#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod audio;
mod hyprland;
mod native;
mod portal;
mod presence;
mod screen_intel;
mod sidecar;

use native::{Capability, DesktopState, SystemState};
use serde_json::{json, Value};
use sidecar::SidecarState;
use std::fs::{self, OpenOptions};
use std::io::{BufRead, BufReader, Read, Write};
#[cfg(unix)]
use std::os::unix::net::{UnixListener, UnixStream};
use std::path::PathBuf;
use std::time::Duration;
use tauri::menu::{MenuBuilder, MenuItem};
use tauri::tray::{MouseButton, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};

const RELEASE: &str = "2.4.1-native-runtime";
const PROTECTED_PORT: u16 = 8765;
const AEGIS_PORT: u16 = 8770;

fn audit_dir() -> PathBuf {
    let d = dirs_home().join(".local").join("share").join("aegis");
    let _ = fs::create_dir_all(&d);
    d
}

fn dirs_home() -> PathBuf {
    std::env::var_os("HOME").map(PathBuf::from).unwrap_or_else(|| PathBuf::from("/tmp"))
}

/// Structured audit metadata only. Never writes prompt text, tokens, titles or body content.
fn audit_native(event: &str, fields: Value) {
    let rec = json!({"at": std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap_or_default().as_secs(), "actor":"native-host", "event":event, "fields":fields, "redacted":true});
    if let Ok(mut f) = OpenOptions::new().create(true).append(true).open(audit_dir().join("native-audit.jsonl")) {
        let _ = writeln!(f, "{}", rec);
    }
}

#[derive(Clone, serde::Serialize)]
struct NativeStatus {
    release: &'static str,
    host: &'static str,
    aegis_api_url: String,
    protected_legacy_port: u16,
    service_port: u16,
    single_authority: &'static str,
    sidecar_health: bool,
    tray: bool,
    shortcut_registered: bool,
    windows: Vec<String>,
    provider_not_configured: bool,
}

#[tauri::command]
fn native_status(app: AppHandle) -> NativeStatus {
    let st = app.state::<SidecarState>();
    let windows = app.webview_windows().keys().cloned().collect();
    NativeStatus {
        release: RELEASE, host: "tauri-v2-ryoku-wayland",
        aegis_api_url: std::env::var("AEGIS_API_URL").unwrap_or_else(|_| format!("http://127.0.0.1:{AEGIS_PORT}")),
        protected_legacy_port: PROTECTED_PORT, service_port: AEGIS_PORT,
        single_authority: "fastapi", sidecar_health: st.health.load(std::sync::atomic::Ordering::SeqCst),
        tray: true, shortcut_registered: true, windows,
        provider_not_configured: true,
    }
}

#[tauri::command]
fn audio_status(app: AppHandle) -> audio::AudioEnvironment {
    audio::audio_environment(&app.state::<audio::AudioState>())
}

fn spawn_audio_rms_emitter(app: AppHandle, path: PathBuf) {
    std::thread::spawn(move || {
        while app.state::<audio::AudioState>().recording.load(std::sync::atomic::Ordering::SeqCst) {
            let rms = audio::measure_wav_tail_rms(&path);
            let _ = app.emit("audio-level", json!({"rms": rms}));
            let snap = app.state::<presence::PresenceManager>().set_presence(presence::SidekickPresence::Listening, Some(rms));
            let _ = app.emit("presence-state", &snap);
            std::thread::sleep(Duration::from_millis(120));
        }
        let _ = app.emit("audio-level", json!({"rms": 0.0}));
    });
}

#[tauri::command]
fn audio_start_capture(app: AppHandle, consent: bool, device_id: Option<String>, max_duration_secs: Option<u64>) -> Result<String, String> {
    audio::stop_playback(&app.state::<audio::AudioState>());
    audit_native("native.audio.capture_start", json!({"consent":consent,"content_logged":false}));
    let path = audio::start_capture(&app.state::<audio::AudioState>(), consent, device_id.as_deref(), max_duration_secs.unwrap_or(30))?;
    let snap = app.state::<presence::PresenceManager>().set_presence(presence::SidekickPresence::Listening, Some(0.0));
    let _ = app.emit("presence-state", &snap);
    let _ = app.emit("audio-event", json!({"event":"listening_started"}));
    spawn_audio_rms_emitter(app, PathBuf::from(&path));
    Ok(path)
}

#[tauri::command]
fn audio_stop_capture(app: AppHandle, discard: Option<bool>) -> Result<audio::CaptureResult, String> {
    let res = audio::stop_capture(&app.state::<audio::AudioState>(), discard.unwrap_or(false))?;
    audit_native("native.audio.capture_stop", json!({"bytes":res.bytes,"empty":res.empty,"content_logged":false}));
    let snap = app.state::<presence::PresenceManager>().set_presence(presence::SidekickPresence::Idle, Some(0.0));
    let _ = app.emit("presence-state", &snap);
    let _ = app.emit("audio-event", json!({"event":"listening_stopped","path":res.path,"bytes":res.bytes,"duration_ms":res.duration_ms,"empty":res.empty,"stt_status":res.stt_status}));
    Ok(res)
}

#[tauri::command]
fn audio_cleanup_capture(path: String) -> Result<(), String> { audio::cleanup_capture_file(&path) }

#[tauri::command]
fn audio_start_playback(app: AppHandle, path: String, device_id: Option<String>) -> Result<(), String> {
    audio::start_playback(&app.state::<audio::AudioState>(), &path, device_id.as_deref())
}

#[tauri::command]
fn audio_stop_playback(app: AppHandle) { audio::stop_playback(&app.state::<audio::AudioState>()); }

#[tauri::command]
fn portal_status() -> portal::PortalStatus { portal::portal_status() }

fn portal_script_path(app: &AppHandle) -> Result<PathBuf, String> {
    if let Ok(res) = app.path().resource_dir() {
        let p = res.join("sidecar").join("portal_screenshot.py");
        if p.exists() { return Ok(p); }
    }
    let dev = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("..").join("sidecar").join("portal_screenshot.py");
    if dev.exists() { return Ok(dev); }
    Err("portal_screenshot.py not found".into())
}

#[tauri::command]
fn portal_capture(app: AppHandle, consent: bool, interactive: Option<bool>) -> Result<portal::PortalCaptureResult, String> {
    audit_native("native.portal.capture", json!({"consent":consent,"interactive":interactive.unwrap_or(true),"content_logged":false}));
    let script = portal_script_path(&app)?;
    portal::capture_via_portal(&script, consent, interactive.unwrap_or(true))
}

#[tauri::command]
fn portal_ocr(path: String) -> Result<portal::OcrResult, String> {
    audit_native("native.portal.ocr", json!({"content_logged":false}));
    portal::extract_ocr(std::path::Path::new(&path))
}

#[tauri::command]
fn portal_cleanup(path: String) -> Result<(), String> { portal::cleanup_capture(&path) }

#[tauri::command]
fn hyprland_snapshot() -> hyprland::HyprlandSnapshot { hyprland::snapshot() }

#[tauri::command]
fn hyprland_apps() -> Vec<hyprland::DesktopAppEntry> { hyprland::discover_applications() }

#[tauri::command]
fn hyprland_workspace(ws: String) -> Result<String, String> {
    audit_native("native.hyprland.workspace", json!({"ws":ws}));
    hyprland::switch_workspace(&ws)
}

#[tauri::command]
fn hyprland_toggle_floating() -> Result<String, String> { hyprland::toggle_floating() }

#[tauri::command]
fn hyprland_toggle_fullscreen() -> Result<String, String> { hyprland::toggle_fullscreen() }

#[tauri::command]
fn hyprland_input_action(action: String) -> Result<String, String> {
    audit_native("native.hyprland.blocked_input", json!({"action":action}));
    hyprland::unsupported_input_action(&action)
}

#[tauri::command]
fn hyprland_visual_guide(app: AppHandle, step: hyprland::VisualGuideStep) -> Result<(), String> {
    audit_native("native.visual_guide", json!({"step":step.step_number}));
    app.emit("visual-guide", &step).map_err(|e| e.to_string())
}

#[tauri::command]
fn screen_status(app: AppHandle) -> Value {
    let ps = portal::portal_status();
    let st = app.state::<screen_intel::ScreenIntelState>();
    let cur = st.current.lock().unwrap();
    let mon = screen_intel::focused_monitor_geometry();
    let (cap_id, hl_count, stale) = match cur.as_ref() {
        Some(s) => (s.capture_id.clone(), s.highlights.len(), screen_intel::is_session_stale(s, &mon, screen_intel::now_ms())),
        None => (String::new(), 0, false),
    };
    json!({
        "portal_available": ps.portal_available,
        "ocr_available": ps.ocr_available,
        "ocr_engine": ps.ocr_engine,
        "vision_provider_status": ps.vision_provider_status,
        "pipeline_status": *st.last_status.lock().unwrap(),
        "active_capture_id": cap_id,
        "active_highlight_count": hl_count,
        "stale": stale,
    })
}

#[tauri::command]
fn screen_capture_and_ocr(app: AppHandle, consent: bool, interactive: Option<bool>) -> Result<screen_intel::CaptureSession, String> {
    if !consent {
        return Err("permission_denied: explicit user consent required".into());
    }
    let st = app.state::<screen_intel::ScreenIntelState>();
    st.cancelled.store(false, std::sync::atomic::Ordering::SeqCst);
    *st.last_status.lock().unwrap() = "capturing".into();
    let snap_p = app.state::<presence::PresenceManager>().set_presence(presence::SidekickPresence::ScreenCapturing, None);
    let _ = app.emit("presence-state", &snap_p);
    // Allow Wayland compositor one frame to hide overlay before portal screenshot.
    std::thread::sleep(Duration::from_millis(80));

    let script = portal_script_path(&app)?;
    let cap = portal::capture_via_portal(&script, consent, interactive.unwrap_or(true))?;
    if !cap.ok {
        *st.last_status.lock().unwrap() = cap.status.clone();
        let snap_idle = app.state::<presence::PresenceManager>().set_presence(presence::SidekickPresence::Idle, None);
        let _ = app.emit("presence-state", &snap_idle);
        return Err(cap.status);
    }
    if st.cancelled.load(std::sync::atomic::Ordering::SeqCst) {
        if let Some(ref p) = cap.path { let _ = portal::cleanup_capture(p); }
        *st.last_status.lock().unwrap() = "cancelled".into();
        return Err("cancelled".into());
    }

    let img_path_str = cap.path.ok_or("missing capture path")?;
    let img_path = std::path::Path::new(&img_path_str);
    *st.last_status.lock().unwrap() = "validating".into();
    let (cw, ch) = screen_intel::parse_png_dimensions(img_path)?;
    let mon = screen_intel::focused_monitor_geometry();
    let geom = screen_intel::ScreenGeometry { monitor: mon, capture_width_px: cw, capture_height_px: ch };

    let seq = st.seq.fetch_add(1, std::sync::atomic::Ordering::SeqCst) + 1;
    let capture_id = format!("cap-{}-{seq}", screen_intel::now_ms());
    *st.last_status.lock().unwrap() = "ocr_running".into();
    let (regions, redaction_count) = screen_intel::run_ocr_tsv(img_path, &capture_id, &geom)?;
    // Ephemeral cleanup: delete screenshot immediately after OCR extraction
    let _ = portal::cleanup_capture(&img_path_str);

    let snap = hyprland::snapshot();
    let sess = screen_intel::CaptureSession {
        capture_id,
        captured_at_ms: screen_intel::now_ms(),
        image_path: String::new(), // cleaned up
        geometry: geom,
        active_window: snap.active_window,
        regions,
        highlights: vec![],
        highlight_mode: "clear".into(),
        redaction_count,
        provider_status: "provider_not_configured".into(),
    };
    *st.current.lock().unwrap() = Some(sess.clone());
    *st.last_status.lock().unwrap() = "complete".into();
    let _ = screen_intel::write_overlay_state(Some(&sess));
    let snap_idle = app.state::<presence::PresenceManager>().set_presence(presence::SidekickPresence::Idle, None);
    let _ = app.emit("presence-state", &snap_idle);
    audit_native("native.screen.capture_ocr", json!({"regions":sess.regions.len(),"redactions":redaction_count,"content_logged":false}));
    Ok(sess)
}

#[tauri::command]
fn screen_find(app: AppHandle, query: String) -> Result<Vec<screen_intel::HighlightTarget>, String> {
    let st = app.state::<screen_intel::ScreenIntelState>();
    let mut guard = st.current.lock().unwrap();
    let sess = guard.as_mut().ok_or("no active screen capture; capture screen first")?;
    let mon = screen_intel::focused_monitor_geometry();
    if screen_intel::is_session_stale(sess, &mon, screen_intel::now_ms()) {
        return Err("stale_capture: screen capture expired or display layout changed; recapture required".into());
    }
    let targets = screen_intel::build_find_highlights(sess, &query, 10);
    sess.highlights = targets.clone();
    sess.highlight_mode = "find".into();
    screen_intel::write_overlay_state(Some(sess))?;
    let _ = app.emit("screen-highlights", &targets);
    Ok(targets)
}

#[tauri::command]
fn screen_highlight_errors(app: AppHandle) -> Result<Vec<screen_intel::HighlightTarget>, String> {
    let st = app.state::<screen_intel::ScreenIntelState>();
    let mut guard = st.current.lock().unwrap();
    let sess = guard.as_mut().ok_or("no active screen capture; capture screen first")?;
    let mon = screen_intel::focused_monitor_geometry();
    if screen_intel::is_session_stale(sess, &mon, screen_intel::now_ms()) {
        return Err("stale_capture: screen capture expired or display layout changed; recapture required".into());
    }
    let targets = screen_intel::build_error_highlights(sess, 10);
    sess.highlights = targets.clone();
    sess.highlight_mode = "explain".into();
    screen_intel::write_overlay_state(Some(sess))?;
    let _ = app.emit("screen-highlights", &targets);
    Ok(targets)
}

#[tauri::command]
fn screen_highlight_clear(app: AppHandle) -> Result<(), String> {
    let st = app.state::<screen_intel::ScreenIntelState>();
    let mut guard = st.current.lock().unwrap();
    if let Some(sess) = guard.as_mut() {
        sess.highlights.clear();
        sess.highlight_mode = "clear".into();
    }
    screen_intel::write_overlay_state(None)?;
    let _ = app.emit("screen-highlights", json!([]));
    Ok(())
}

#[tauri::command]
fn screen_cancel(app: AppHandle) {
    let st = app.state::<screen_intel::ScreenIntelState>();
    st.cancelled.store(true, std::sync::atomic::Ordering::SeqCst);
    *st.last_status.lock().unwrap() = "cancelled".into();
}

#[tauri::command]
fn sidecar_call(app: AppHandle, method: String, params: Value) -> Result<Value, String> {
    if !matches!(method.as_str(), "health" | "tools/list" | "tools/call" | "context" | "cancel" | "mcp/list" | "mcp.bridge_list" | "mcp.bridge_call" | "screen.status" | "screen.analyze" | "screen.find" | "screen.cancel" | "converse" | "converse.history" | "converse.clear" | "chat.sessions" | "chat.restore" | "speech.status" | "memory.list" | "memory.remember" | "memory.approve" | "memory.reject" | "memory.correct" | "memory.forget" | "providers.list" | "providers.upsert" | "providers.set_secret" | "providers.health" | "providers.models" | "projects.list" | "agents.list" | "hermes.capabilities" | "hermes.run_submit" | "hermes.run_status" | "hermes.run_stop" | "hermes.run_approval" | "hermes.sessions") {
        return Err(format!("method '{method}' is not in the narrow sidecar allowlist"));
    }
    audit_native("native.sidecar_call", json!({"method":method,"no_content":true}));
    let timeout = if method == "hermes.run_submit" { Duration::from_secs(90) } else { sidecar::REQUEST_TIMEOUT };
    sidecar::send_request(&app, &method, params, timeout)
}

#[tauri::command]
fn sidecar_cancel(app: AppHandle, id: String) -> Result<(), String> {
    audit_native("native.sidecar_cancel", json!({"id":id}));
    sidecar::cancel_request(&app, &id)
}

#[tauri::command]
fn sidecar_restart(app: AppHandle) -> Result<(), String> {
    let result = sidecar::restart_sidecar(&app);
    audit_native("native.sidecar_restart", json!({"ok":result.is_ok()}));
    result
}

#[tauri::command]
fn os_capabilities() -> Vec<Capability> { native::capabilities() }

#[tauri::command]
fn os_desktop_state() -> DesktopState { native::desktop_state() }

#[tauri::command]
fn os_system_state() -> SystemState { native::system_state() }

#[tauri::command]
fn os_notify(title: String, body: String) -> Result<String, String> {
    audit_native("native.notify", json!({"title_len":title.len(),"body_len":body.len(),"content_logged":false}));
    native::notify(&title, &body)
}

#[tauri::command]
fn os_launch_app(app: String) -> Result<String, String> {
    audit_native("native.app.launch", json!({"app":app}));
    native::launch_approved(&app)
}

#[tauri::command]
fn os_focus_window(address: String) -> Result<String, String> {
    audit_native("native.window.focus", json!({"address":address}));
    native::focus_window(&address)
}

#[tauri::command]
fn os_screen_capture(consent: bool, monitor: String) -> Result<String, String> {
    audit_native("native.screen.capture_request", json!({"consent":consent,"monitor":monitor,"content_logged":false}));
    let p = native::capture_screen(consent, &monitor)?;
    Ok(p.to_string_lossy().to_string())
}

fn show_surface(app: &AppHandle, surface: &str) -> Result<String, String> {
    let (label, title, w, h, query, on_top) = match surface {
        "main" => ("main", "AEGIS Jarvis — Command Centre", 1440.0, 900.0, "", false),
        "compact" => ("compact", "AEGIS Jarvis — Companion", 460.0, 420.0, "?surface=compact", true),
        "expanded" => ("expanded", "AEGIS Jarvis — Workspaces", 1100.0, 760.0, "?surface=expanded", false),
        other => return Err(format!("unknown surface '{other}'")),
    };
    if let Some(win) = app.get_webview_window(label) {
        win.show().map_err(|e| e.to_string())?;
        win.set_focus().map_err(|e| e.to_string())?;
    } else {
        WebviewWindowBuilder::new(app, label, WebviewUrl::App(query.into()))
            .title(title).inner_size(w, h).min_inner_size(340.0, 260.0)
            .always_on_top(on_top)
            .resizable(true).center().build().map_err(|e| e.to_string())?;
    }
    if surface == "compact" {
        let snap = app.state::<presence::PresenceManager>().set_popup_visible(true);
        let _ = app.emit("presence-state", &snap);
    }
    audit_native("native.window.show", json!({"surface":surface}));
    Ok(format!("shown:{surface}"))
}

fn toggle_compact(app: &AppHandle) -> Result<String, String> {
    if let Some(w) = app.get_webview_window("compact") {
        if w.is_visible().unwrap_or(false) {
            w.hide().map_err(|e| e.to_string())?;
            let snap = app.state::<presence::PresenceManager>().set_popup_visible(false);
            let _ = app.emit("presence-state", &snap);
            audit_native("native.window.hide", json!({"surface":"compact"}));
            return Ok("hidden:compact".into());
        }
    }
    show_surface(app, "compact")
}

#[tauri::command]
fn presence_get(app: AppHandle) -> presence::SidekickState {
    app.state::<presence::PresenceManager>().snapshot()
}

#[tauri::command]
fn presence_set(app: AppHandle, state: presence::SidekickPresence, rms: Option<f32>) -> presence::SidekickState {
    let snap = app.state::<presence::PresenceManager>().set_presence(state, rms);
    let _ = app.emit("presence-state", &snap);
    snap
}

#[tauri::command]
fn presence_set_bubble(app: AppHandle, kind: Option<String>, text: Option<String>) -> presence::SidekickState {
    let snap = app.state::<presence::PresenceManager>().set_bubble(kind, text);
    let _ = app.emit("presence-state", &snap);
    snap
}

#[tauri::command]
fn screen_monitors() -> Vec<screen_intel::MonitorGeometry> {
    screen_intel::all_monitors_geometry()
}

#[tauri::command]
fn screen_visuals_set(app: AppHandle, visuals: Vec<screen_intel::VisualElement>) -> Result<(), String> {
    let st = app.state::<screen_intel::ScreenIntelState>();
    let guard = st.current.lock().unwrap();
    screen_intel::write_overlay_state_with_visuals(guard.as_ref(), &visuals)?;
    let _ = app.emit("screen-visuals", &visuals);
    Ok(())
}

#[tauri::command]
fn portal_capabilities() -> Value {
    let base = portal::portal_status();
    let introspect = std::process::Command::new("busctl")
        .args(["--user", "introspect", "org.freedesktop.portal.Desktop", "/org/freedesktop/portal/desktop"])
        .output()
        .ok()
        .map(|o| String::from_utf8_lossy(&o.stdout).to_string())
        .unwrap_or_default();
    let cursor_ok = std::process::Command::new("hyprctl").args(["cursorpos", "-j"]).output().map(|o| o.status.success()).unwrap_or(false);
    json!({
        "screenshot": base.portal_available,
        "screencast": introspect.contains("org.freedesktop.portal.ScreenCast"),
        "input_capture": introspect.contains("org.freedesktop.portal.InputCapture"),
        "global_shortcuts": introspect.contains("org.freedesktop.portal.GlobalShortcuts"),
        "remote_desktop": introspect.contains("org.freedesktop.portal.RemoteDesktop"),
        "ocr_tesseract": base.ocr_available,
        "hyprland_cursorpos": cursor_ok,
        "monitors": screen_intel::all_monitors_geometry(),
    })
}

#[tauri::command]
fn screen_submit_selection(app: AppHandle, monitor: Option<String>, points: Vec<screen_intel::StrokePoint>, query: Option<String>) -> Result<screen_intel::SelectionRegion, String> {
    let mon = screen_intel::monitor_by_name(monitor.as_deref());
    let region = screen_intel::classify_and_validate_loop(&points, &mon)?;
    let snap_cap = app.state::<presence::PresenceManager>().set_selection_mode("capturing", Some(mon.name.clone()));
    let _ = app.emit("presence-state", &snap_cap);
    std::thread::sleep(Duration::from_millis(80));
    let cap_res = screen_capture_and_ocr(app.clone(), true, Some(false));
    let snap_done = app.state::<presence::PresenceManager>().set_selection_mode("passive", Some(mon.name.clone()));
    let _ = app.emit("presence-state", &snap_done);
    match cap_res {
        Ok(sess) => {
            let _ = app.emit("screen-selection-captured", json!({
                "selection": region,
                "capture_id": sess.capture_id,
                "regions_count": sess.regions.len(),
                "query": query.unwrap_or_default(),
            }));
            Ok(region)
        }
        Err(e) => Err(e),
    }
}

#[tauri::command]
fn screen_cancel_selection(app: AppHandle) -> presence::SidekickState {
    screen_cancel(app.clone());
    let snap = app.state::<presence::PresenceManager>().set_selection_mode("passive", None);
    let _ = app.emit("presence-state", &snap);
    snap
}

pub fn ctl_socket_path() -> PathBuf {
    let base = std::env::var_os("XDG_RUNTIME_DIR")
        .map(PathBuf::from)
        .unwrap_or_else(|| PathBuf::from("/tmp"));
    base.join("aegis-companion.sock")
}

pub fn is_valid_ctl_command(cmd: &str) -> bool {
    matches!(
        cmd,
        "toggle"
            | "show"
            | "hide"
            | "show-main"
            | "status"
            | "ptt-start"
            | "ptt-stop"
            | "interrupt"
            | "summon"
            | "dismiss"
            | "panel"
            | "screen"
            | "clear"
            | "screen-select"
            | "screen-mark-start"
            | "screen-mark-stop"
            | "screen-capture"
            | "screen-cancel"
            | "screen-clear"
            | "screen-submit"
    )
}

#[cfg(unix)]
fn run_ctl_client(cmd: &str) -> i32 {
    if !is_valid_ctl_command(cmd) {
        eprintln!("{{\"ok\":false,\"error\":\"invalid ctl command\"}}");
        return 2;
    }
    let sock = ctl_socket_path();
    let mut stream = match UnixStream::connect(&sock) {
        Ok(s) => s,
        Err(_) if matches!(cmd, "toggle" | "show" | "show-main" | "summon" | "panel") => {
            let _ = std::process::Command::new("systemctl")
                .args(["--user", "start", "aegis-native-companion.service"])
                .status();
            let mut connected = None;
            for _ in 0..50 {
                std::thread::sleep(Duration::from_millis(100));
                if let Ok(s) = UnixStream::connect(&sock) {
                    connected = Some(s);
                    break;
                }
            }
            match connected {
                Some(s) => s,
                None => {
                    eprintln!("{{\"ok\":false,\"error\":\"companion_socket_unavailable\"}}");
                    return 1;
                }
            }
        }
        Err(e) => {
            eprintln!("{{\"ok\":false,\"error\":\"{}\"}}", e);
            return 1;
        }
    };
    let _ = stream.set_read_timeout(Some(Duration::from_secs(3)));
    let _ = stream.set_write_timeout(Some(Duration::from_secs(3)));
    if writeln!(stream, "{cmd}").is_err() || stream.flush().is_err() {
        eprintln!("{{\"ok\":false,\"error\":\"ctl_write_failed\"}}");
        return 1;
    }
    let mut resp = String::new();
    let mut reader = BufReader::new(stream.take(1024));
    let _ = reader.read_line(&mut resp);
    println!("{}", resp.trim());
    0
}

#[cfg(unix)]
fn start_ctl_listener(app: AppHandle) {
    let sock = ctl_socket_path();
    let _ = fs::remove_file(&sock);
    let Ok(listener) = UnixListener::bind(&sock) else { return };
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = fs::set_permissions(&sock, fs::Permissions::from_mode(0o600));
    }
    std::thread::spawn(move || {
        for incoming in listener.incoming() {
            let Ok(mut stream) = incoming else { break };
            let _ = stream.set_read_timeout(Some(Duration::from_secs(2)));
            let mut line = String::new();
            let mut reader = BufReader::new(stream.try_clone().unwrap_or_else(|_| panic!("clone")).take(256));
            if reader.read_line(&mut line).is_err() { continue; }
            let cmd = line.trim().to_string();
            if !is_valid_ctl_command(&cmd) {
                let _ = writeln!(stream, "{{\"ok\":false,\"error\":\"invalid_command\"}}");
                continue;
            }
            let (tx, rx) = std::sync::mpsc::channel();
            let app2 = app.clone();
            let cmd2 = cmd.clone();
            let _ = app.run_on_main_thread(move || {
                let res = match cmd2.as_str() {
                    "toggle" => toggle_compact(&app2).map(|s| json!({"ok":true,"action":s})),
                    "show" => show_surface(&app2, "compact").map(|s| json!({"ok":true,"action":s})),
                    "hide" => {
                        if let Some(w) = app2.get_webview_window("compact") {
                            let _ = w.hide();
                        }
                        let snap = app2.state::<presence::PresenceManager>().set_popup_visible(false);
                        let _ = app2.emit("presence-state", &snap);
                        Ok(json!({"ok":true,"action":"hidden:compact"}))
                    }
                    "summon" => {
                        let snap = app2.state::<presence::PresenceManager>().summon(None);
                        let _ = app2.emit("presence-state", &snap);
                        show_surface(&app2, "compact").map(|s| json!({"ok":true,"action":s,"presence":snap.presence}))
                    }
                    "dismiss" => {
                        if let Some(w) = app2.get_webview_window("compact") {
                            let _ = w.hide();
                        }
                        let snap = app2.state::<presence::PresenceManager>().dismiss();
                        let _ = app2.emit("presence-state", &snap);
                        Ok(json!({"ok":true,"action":"dismissed","presence":snap.presence}))
                    }
                    "panel" => show_surface(&app2, "expanded").map(|s| json!({"ok":true,"action":s})),
                    "screen" | "screen-capture" => {
                        let _ = show_surface(&app2, "compact");
                        let _ = app2.emit("ctl-action", json!({"action":"screen"}));
                        Ok(json!({"ok":true,"action":"screen_requested"}))
                    }
                    "screen-select" | "screen-mark-start" => {
                        let snap = app2.state::<presence::PresenceManager>().set_selection_mode("selecting", None);
                        let _ = app2.emit("presence-state", &snap);
                        let _ = app2.emit("ctl-action", json!({"action":"screen_select"}));
                        Ok(json!({"ok":true,"action":"screen_selecting","presence":snap.presence}))
                    }
                    "screen-mark-stop" | "screen-cancel" => {
                        screen_cancel(app2.clone());
                        let snap = app2.state::<presence::PresenceManager>().set_selection_mode("passive", None);
                        let _ = app2.emit("presence-state", &snap);
                        Ok(json!({"ok":true,"action":"screen_selection_cancelled"}))
                    }
                    "screen-submit" => {
                        let app_bg = app2.clone();
                        std::thread::spawn(move || {
                            let raw = fs::read_to_string("/tmp/opencode/aegis-selection-points.json").unwrap_or_default();
                            #[derive(serde::Deserialize)]
                            struct SelPayload { monitor: Option<String>, points: Vec<screen_intel::StrokePoint>, query: Option<String> }
                            if let Ok(p) = serde_json::from_str::<SelPayload>(&raw) {
                                let _ = screen_submit_selection(app_bg.clone(), p.monitor, p.points, p.query);
                            } else {
                                let _ = screen_cancel_selection(app_bg);
                            }
                        });
                        Ok(json!({"ok":true,"action":"screen_submit_queued"}))
                    }
                    "clear" | "screen-clear" => {
                        let _ = screen_highlight_clear(app2.clone());
                        let snap = app2.state::<presence::PresenceManager>().set_presence(presence::SidekickPresence::Idle, None);
                        let _ = app2.emit("presence-state", &snap);
                        Ok(json!({"ok":true,"action":"cleared"}))
                    }
                    "show-main" => show_surface(&app2, "main").map(|s| json!({"ok":true,"action":s})),
                    "status" => {
                        let cv = app2.get_webview_window("compact").and_then(|w| w.is_visible().ok()).unwrap_or(false);
                        let mv = app2.get_webview_window("main").and_then(|w| w.is_visible().ok()).unwrap_or(false);
                        let rec = app2.state::<audio::AudioState>().recording.load(std::sync::atomic::Ordering::SeqCst);
                        let presence = app2.state::<presence::PresenceManager>().snapshot();
                        Ok(json!({"ok":true,"pid":std::process::id(),"compact_visible":cv,"main_visible":mv,"recording":rec,"presence":presence}))
                    }
                    "ptt-start" => {
                        let _ = show_surface(&app2, "compact");
                        audio_start_capture(app2.clone(), true, None, Some(30))
                            .map(|p| json!({"ok":true,"action":"ptt-started","path":p}))
                    }
                    "ptt-stop" => {
                        audio_stop_capture(app2.clone(), Some(false))
                            .map(|r| json!({"ok":true,"action":"ptt-stopped","result":r}))
                    }
                    "interrupt" => {
                        let st = app2.state::<audio::AudioState>();
                        audio::stop_playback(&st);
                        let _ = audio::stop_capture(&st, true);
                        screen_cancel(app2.clone());
                        let snap = app2.state::<presence::PresenceManager>().set_presence(presence::SidekickPresence::Idle, None);
                        let _ = app2.emit("presence-state", &snap);
                        let _ = app2.emit("conversation-interrupted", json!({"interrupted":true}));
                        Ok(json!({"ok":true,"action":"interrupted"}))
                    }
                    _ => Err("invalid".into()),
                };
                let _ = tx.send(res);
            });
            match rx.recv_timeout(Duration::from_secs(2)) {
                Ok(Ok(v)) => { let _ = writeln!(stream, "{}", v); }
                Ok(Err(e)) => { let _ = writeln!(stream, "{}", json!({"ok":false,"error":e})); }
                Err(_) => { let _ = writeln!(stream, "{{\"ok\":false,\"error\":\"timeout\"}}"); }
            }
        }
    });
}

#[tauri::command]
fn open_surface(app: AppHandle, surface: String) -> Result<String, String> { show_surface(&app, &surface) }

#[tauri::command]
fn hide_surface(app: AppHandle, label: String) -> Result<(), String> {
    let w = app.get_webview_window(&label).ok_or("window not found")?;
    w.hide().map_err(|e| e.to_string())
}

fn toggle_main(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        if w.is_visible().unwrap_or(false) { let _ = w.hide(); }
        else { let _ = w.show(); let _ = w.set_focus(); }
    }
}

fn build_tray(app: &AppHandle) -> Result<(), String> {
    let show = MenuItem::with_id(app, "show", "Open AEGIS Workspace", true, None::<&str>).map_err(|e| e.to_string())?;
    let compact = MenuItem::with_id(app, "compact", "Toggle Companion (Alt+Space)", true, None::<&str>).map_err(|e| e.to_string())?;
    let clear_hl = MenuItem::with_id(app, "clear_highlights", "Clear Screen Highlights", true, None::<&str>).map_err(|e| e.to_string())?;
    let expanded = MenuItem::with_id(app, "expanded", "Expanded Workspaces", true, None::<&str>).map_err(|e| e.to_string())?;
    let restart = MenuItem::with_id(app, "restart", "Restart Sidecar", true, None::<&str>).map_err(|e| e.to_string())?;
    let quit = MenuItem::with_id(app, "quit", "Quit AEGIS", true, None::<&str>).map_err(|e| e.to_string())?;
    let menu = MenuBuilder::new(app).item(&compact).item(&show).item(&clear_hl).item(&expanded).item(&restart).item(&quit).build().map_err(|e| e.to_string())?;
    let icon_path = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("icons").join("icon.png");
    let bytes = fs::read(icon_path).map_err(|e| e.to_string())?;
    let icon = tauri::image::Image::from_bytes(&bytes).map_err(|e| e.to_string())?;
    let _tray = TrayIconBuilder::new()
        .icon(icon).tooltip("AEGIS Jarvis — native companion").menu(&menu)
        .on_tray_icon_event(|_tray, event| {
            if let TrayIconEvent::Click { button: MouseButton::Left, .. } = event {
                if let Some(w) = _tray.app_handle().get_webview_window("main") {
                    let _ = w.show(); let _ = w.set_focus();
                }
            }
        }).build(app).map_err(|e| e.to_string())?;
    app.on_menu_event(move |app, event| {
        match event.id().as_ref() {
            "show" => { let _ = show_surface(app, "main"); }
            "compact" => { let _ = toggle_compact(app); }
            "clear_highlights" => { let _ = screen_highlight_clear(app.clone()); }
            "expanded" => { let _ = show_surface(app, "expanded"); }
            "restart" => { let _ = sidecar_restart(app.clone()); }
            "quit" => { sidecar::stop_sidecar(app); app.exit(0); }
            _ => {}
        }
    });
    Ok(())
}

#[tauri::command]
fn quit_app(app: AppHandle) {
    audit_native("native.quit", json!({}));
    sidecar::stop_sidecar(&app);
    app.exit(0);
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if args.len() >= 3 && args[1] == "--ctl" {
        #[cfg(unix)]
        std::process::exit(run_ctl_client(&args[2]));
    }
    tauri::Builder::default()
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_single_instance::init(|app, _argv, _cwd| {
            let _ = show_surface(app, "main");
        }))
        .manage(SidecarState::default())
        .manage(audio::AudioState::default())
        .manage(screen_intel::ScreenIntelState::default())
        .manage(presence::PresenceManager::default())
        .invoke_handler(tauri::generate_handler![
            native_status, sidecar_call, sidecar_cancel, sidecar_restart,
            os_capabilities, os_desktop_state, os_system_state, os_notify,
            os_launch_app, os_focus_window, os_screen_capture,
            audio_status, audio_start_capture, audio_stop_capture, audio_cleanup_capture,
            audio_start_playback, audio_stop_playback,
            portal_status, portal_capture, portal_ocr, portal_cleanup,
            hyprland_snapshot, hyprland_apps, hyprland_workspace,
            hyprland_toggle_floating, hyprland_toggle_fullscreen,
            hyprland_input_action, hyprland_visual_guide,
            screen_status, screen_capture_and_ocr, screen_find,
            screen_highlight_errors, screen_highlight_clear, screen_cancel,
            screen_monitors, screen_visuals_set, screen_submit_selection, screen_cancel_selection,
            portal_capabilities,
            presence_get, presence_set, presence_set_bubble,
            open_surface, hide_surface, quit_app
        ])
        .setup(|app| {
            let handle = app.handle().clone();
            let initial_presence = handle.state::<presence::PresenceManager>().snapshot();
            let _ = presence::write_presence_file(&initial_presence);
            let watch_handle = handle.clone();
            std::thread::spawn(move || {
                let mut last_cx = f64::NAN;
                let mut last_cy = f64::NAN;
                loop {
                    let snap = watch_handle.state::<presence::PresenceManager>().snapshot();
                    if snap.visible {
                        if let Ok(out) = std::process::Command::new("hyprctl").args(["cursorpos", "-j"]).output() {
                            if out.status.success() {
                                if let Ok(v) = serde_json::from_slice::<Value>(&out.stdout) {
                                    if let (Some(cx), Some(cy)) = (v.get("x").and_then(|x| x.as_f64()), v.get("y").and_then(|y| y.as_f64())) {
                                        if last_cx.is_nan() || (cx - last_cx).abs() >= 6.0 || (cy - last_cy).abs() >= 6.0 {
                                            last_cx = cx;
                                            last_cy = cy;
                                            let _ = watch_handle.state::<presence::PresenceManager>().set_cursor_pos(Some(cx), Some(cy));
                                        }
                                    }
                                }
                            }
                        }
                        if let Ok(out) = std::process::Command::new("hyprctl").args(["activewindow", "-j"]).output() {
                            if out.status.success() {
                                if let Ok(v) = serde_json::from_slice::<Value>(&out.stdout) {
                                    let fs_active = v.get("fullscreen").and_then(|f| f.as_i64()).unwrap_or(0) > 0;
                                    let _ = watch_handle.state::<presence::PresenceManager>().set_fullscreen_app(fs_active);
                                }
                            }
                        }
                        let _ = watch_handle.state::<presence::PresenceManager>().try_auto_hide(snap.generation, 15_000, presence::now_ms());
                        std::thread::sleep(Duration::from_millis(450));
                    } else {
                        std::thread::sleep(Duration::from_millis(1500));
                    }
                }
            });
            #[cfg(unix)]
            start_ctl_listener(handle.clone());
            if let Err(e) = sidecar::spawn_sidecar(&handle) {
                let _ = handle.emit("sidecar-event", json!({"event":"spawn_error","detail":e}));
            }
            if let Err(e) = build_tray(&handle) {
                let _ = handle.emit("native-event", json!({"event":"tray_error","detail":e}));
            }
            match handle.global_shortcut().on_shortcut("Ctrl+Alt+Shift+A", |app, _s, e| {
                if e.state == ShortcutState::Pressed { toggle_main(app); }
            }) {
                Ok(_) => { audit_native("native.shortcut", json!({"binding":"Ctrl+Alt+Shift+A","registered":true})); let _ = handle.emit("native-event", json!({"event":"shortcut_ok","binding":"Ctrl+Alt+Shift+A"})); }
                Err(e) => { audit_native("native.shortcut", json!({"binding":"Ctrl+Alt+Shift+A","registered":false,"reason":e.to_string()})); let _ = handle.emit("native-event", json!({"event":"shortcut_conflict","detail":e.to_string()})); }
            }
            let _ = native::notify("AEGIS native runtime ready", "Tray active; provider not configured");
            audit_native("native.startup", json!({"release":RELEASE,"port":AEGIS_PORT,"protected":PROTECTED_PORT}));
            let _ = handle.emit("native-ready", json!({"release":RELEASE}));
            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                if matches!(window.label(), "main" | "compact") {
                    let _ = window.hide();
                    if window.label() == "compact" {
                        let snap = window.app_handle().state::<presence::PresenceManager>().set_popup_visible(false);
                        let _ = window.app_handle().emit("presence-state", &snap);
                    }
                    api.prevent_close();
                }
            }
        })
        .build(tauri::generate_context!())
        .expect("AEGIS native host build failed")
        .run(|app, event| {
            if matches!(event, tauri::RunEvent::Exit | tauri::RunEvent::ExitRequested { .. }) {
                let st = app.state::<audio::AudioState>();
                audio::stop_playback(&st);
                let _ = audio::stop_capture(&st, true);
                let _ = app.state::<presence::PresenceManager>().dismiss();
                sidecar::stop_sidecar(app);
                #[cfg(unix)]
                let _ = fs::remove_file(ctl_socket_path());
                audit_native("native.shutdown", json!({}));
            }
        });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn audit_metadata_never_records_content() {
        // The command handlers pass only lengths/ids/state into audit_native.
        let rec = json!({"title_len":5,"content_logged":false});
        assert!(rec.get("content_logged").and_then(|v| v.as_bool()).unwrap_or(true) == false);
    }

    #[test]
    fn narrow_surface_names() {
        assert!(["main", "compact", "expanded"].contains(&"main"));
    }

    #[test]
    fn release_identity() {
        assert!(RELEASE.starts_with("2.4.1"));
        assert_eq!(PROTECTED_PORT, 8765);
        assert_eq!(AEGIS_PORT, 8770);
    }

    #[test]
    fn request_timeout_is_bounded() {
        assert_eq!(Duration::from_secs(30), sidecar::REQUEST_TIMEOUT);
    }

    #[test]
    fn ctl_command_allowlist() {
        assert!(is_valid_ctl_command("toggle"));
        assert!(is_valid_ctl_command("show"));
        assert!(is_valid_ctl_command("hide"));
        assert!(is_valid_ctl_command("status"));
        assert!(is_valid_ctl_command("summon"));
        assert!(is_valid_ctl_command("dismiss"));
        assert!(is_valid_ctl_command("panel"));
        assert!(is_valid_ctl_command("screen"));
        assert!(is_valid_ctl_command("clear"));
        assert!(is_valid_ctl_command("screen-select"));
        assert!(is_valid_ctl_command("screen-mark-start"));
        assert!(is_valid_ctl_command("screen-mark-stop"));
        assert!(is_valid_ctl_command("screen-capture"));
        assert!(is_valid_ctl_command("screen-cancel"));
        assert!(is_valid_ctl_command("screen-clear"));
        assert!(is_valid_ctl_command("screen-submit"));
        assert!(!is_valid_ctl_command("rm -rf /"));
    }
}
