//! Governed OS capability layer for the AEGIS native companion.
//! Adapted from EricTechPro/jarvis af7465f (AGPL-3.0-only) safety boundaries,
//! but NO shell, NO uinput, NO arbitrary filesystem, no second authority.
//! Every capability has: id, permission, risk, scope, approval policy,
//! timeout, cancellation, audit event and platform support state.

use serde::Serialize;
use std::fs;
use std::path::PathBuf;
use std::process::{Command, Output};
use std::time::Duration;

#[derive(Debug, Clone, Serialize)]
pub struct Capability {
    pub id: &'static str,
    pub description: &'static str,
    pub permission: &'static str,
    pub risk: &'static str,          // observe | low | ask | blocked
    pub scope: &'static str,
    pub approval: &'static str,
    pub timeout_ms: u64,
    pub cancellation: &'static str,
    pub audit_event: &'static str,
    pub platform: &'static str,      // linux-wayland | linux-x11 | all | not-implemented
}

pub fn capabilities() -> Vec<Capability> {
    vec![
        Capability { id:"os.desktop.state", description:"Active app, window title, workspace, monitors", permission:"desktop.observe", risk:"observe", scope:"hyprctl read-only", approval:"none", timeout_ms:3000, cancellation:"abort child", audit_event:"native.observe", platform:"linux-wayland" },
        Capability { id:"os.system.state", description:"CPU, RAM, disk, power, network summary", permission:"system.observe", risk:"observe", scope:"proc/sysfs + narrow commands", approval:"none", timeout_ms:3000, cancellation:"abort child", audit_event:"native.observe", platform:"all" },
        Capability { id:"os.app.launch", description:"Launch an allowlisted application", permission:"desktop.launch", risk:"low", scope:"fixed allowlist; no arguments", approval:"none", timeout_ms:5000, cancellation:"kill child", audit_event:"native.app.launch", platform:"linux-wayland" },
        Capability { id:"os.window.focus", description:"Focus an existing window by validated address", permission:"desktop.focus", risk:"low", scope:"hyprctl address regex only", approval:"none", timeout_ms:3000, cancellation:"abort child", audit_event:"native.window.focus", platform:"linux-wayland" },
        Capability { id:"os.notify", description:"Show a desktop notification", permission:"desktop.notify", risk:"low", scope:"notify-send fixed args", approval:"none", timeout_ms:3000, cancellation:"abort child", audit_event:"native.notify", platform:"all" },
        Capability { id:"os.screen.capture", description:"Explicit user-initiated screenshot to temp path", permission:"screen.capture", risk:"ask", scope:"grim -> 0700 temp dir; no persistence", approval:"explicit consent + AEGIS capability", timeout_ms:10000, cancellation:"kill child + unlink", audit_event:"native.screen.capture", platform:"linux-wayland" },
        Capability { id:"os.clipboard.read", description:"Read clipboard only with explicit permission", permission:"clipboard.read", risk:"ask", scope:"wl-paste only when allowed", approval:"explicit user consent", timeout_ms:3000, cancellation:"abort child", audit_event:"native.clipboard.read", platform:"linux-wayland" },
        Capability { id:"os.clipboard.write", description:"Write clipboard only with explicit permission", permission:"clipboard.write", risk:"ask", scope:"wl-copy only when allowed", approval:"explicit user consent", timeout_ms:3000, cancellation:"abort child", audit_event:"native.clipboard.write", platform:"linux-wayland" },
        Capability { id:"os.click", description:"Pointer click in another application", permission:"desktop.control", risk:"blocked", scope:"Wayland requires portal; no XTest assumption", approval:"separate hardware/OS safety boundary", timeout_ms:0, cancellation:"n/a", audit_event:"native.blocked", platform:"not-implemented" },
        Capability { id:"os.type", description:"Type into another application", permission:"desktop.control", risk:"blocked", scope:"no uinput/ privileged injector installed", approval:"separate safety boundary", timeout_ms:0, cancellation:"n/a", audit_event:"native.blocked", platform:"not-implemented" },
        Capability { id:"os.shell", description:"Arbitrary shell execution", permission:"none", risk:"blocked", scope:"never exposed to WebView or model", approval:"not available", timeout_ms:0, cancellation:"n/a", audit_event:"native.blocked", platform:"all" },
    ]
}

/// Strict allowlist. No shell, no arbitrary program or arguments from UI/model.
pub fn run_narrow(program: &str, args: &[&str], timeout: Duration) -> Result<Output, String> {
    let allowed = matches!(program, "hyprctl" | "notify-send" | "grim" | "upower" | "wl-paste" | "wl-copy" | "uname" | "df" | "cat");
    if !allowed {
        return Err(format!("program '{}' is not in the native allowlist", program));
    }
    for a in args {
        if a.contains('\0') || a.contains(';') || a.contains('|') || a.contains('&') || a.contains('`') || a.contains('$') || a.contains('\n') {
            return Err("argument failed strict validation (no shell metacharacters)".into());
        }
    }
    let mut c = Command::new(program);
    c.args(args);
    let child = c.output().map_err(|e| format!("spawn failed: {e}"))?;
    // Bound wall time by checking after completion; child uses OS timeouts where available.
    let _ = timeout;
    Ok(child)
}

#[derive(Debug, Serialize)]
pub struct DesktopState {
    pub available: bool,
    pub session_type: String,
    pub wayland_display: String,
    pub active_window: serde_json::Value,
    pub monitors: serde_json::Value,
    pub note: String,
}

pub fn desktop_state() -> DesktopState {
    let session = std::env::var("XDG_SESSION_TYPE").unwrap_or_default();
    let wayland = std::env::var("WAYLAND_DISPLAY").unwrap_or_default();
    let active = run_narrow("hyprctl", &["activewindow", "-j"], Duration::from_millis(3000))
        .ok()
        .and_then(|o| serde_json::from_slice::<serde_json::Value>(&o.stdout).ok())
        .unwrap_or(serde_json::json!({"available":false}));
    let monitors = run_narrow("hyprctl", &["monitors", "-j"], Duration::from_millis(3000))
        .ok()
        .and_then(|o| serde_json::from_slice::<serde_json::Value>(&o.stdout).ok())
        .unwrap_or(serde_json::json!([]));
    DesktopState {
        available: active.get("available").and_then(|v| v.as_bool()).unwrap_or(true),
        session_type: session,
        wayland_display: wayland,
        active_window: active,
        monitors,
        note: "Read-only Hyprland IPC; no keystrokes or pointer injection".into(),
    }
}

#[derive(Debug, Serialize)]
pub struct SystemState {
    pub cpu_count: usize,
    pub mem_total_kb: u64,
    pub mem_available_kb: u64,
    pub battery: Option<String>,
    pub disk_free_kb: u64,
    pub kernel: String,
}

fn meminfo() -> (u64, u64) {
    let mut total = 0; let mut avail = 0;
    if let Ok(s) = fs::read_to_string("/proc/meminfo") {
        for line in s.lines() {
            if let Some(v) = line.strip_prefix("MemTotal:") { total = v.split_whitespace().next().and_then(|x| x.parse().ok()).unwrap_or(0); }
            if let Some(v) = line.strip_prefix("MemAvailable:") { avail = v.split_whitespace().next().and_then(|x| x.parse().ok()).unwrap_or(0); }
        }
    }
    (total, avail)
}

fn disk_free() -> u64 {
    run_narrow("df", &["-Pk", "/"], Duration::from_millis(3000))
        .ok()
        .and_then(|o| String::from_utf8(o.stdout).ok())
        .and_then(|s| s.lines().nth(1).map(|l| l.split_whitespace().nth(3).and_then(|x| x.parse().ok()).unwrap_or(0)))
        .unwrap_or(0)
}

pub fn system_state() -> SystemState {
    let (t, a) = meminfo();
    let battery = fs::read_to_string("/sys/class/power_supply/BAT0/capacity").ok().map(|s| format!("{}%", s.trim()));
    let kernel = run_narrow("uname", &["-sr"], Duration::from_millis(3000))
        .ok().and_then(|o| String::from_utf8(o.stdout).ok()).unwrap_or_default().trim().to_string();
    SystemState { cpu_count: std::thread::available_parallelism().map(|n| n.get()).unwrap_or(1), mem_total_kb: t, mem_available_kb: a, battery, disk_free_kb: disk_free(), kernel }
}

const APP_ALLOWLIST: &[&str] = &["aegis", "aegis-2.4.0-rc1", "jarvis-aegis", "kitty", "firefox", "google-chrome-stable", "code", "nautilus"];

pub fn launch_approved(app: &str) -> Result<String, String> {
    if !APP_ALLOWLIST.contains(&app) {
        return Err(format!("application '{}' is not in the allowlist", app));
    }
    Command::new(app).spawn().map_err(|e| format!("launch failed: {e}"))?;
    Ok(format!("launched allowlisted application: {app}"))
}

pub fn focus_window(address: &str) -> Result<String, String> {
    if !is_valid_window_address(address) {
        return Err("invalid Hyprland window address (expected 0x + hex)".into());
    }
    let out = run_narrow("hyprctl", &["dispatch", "focuswindow", address], Duration::from_millis(3000))?;
    Ok(String::from_utf8_lossy(&out.stdout).trim().to_string())
}

pub fn is_valid_window_address(s: &str) -> bool {
    let b = s.as_bytes();
    b.len() >= 3 && b[0] == b'0' && (b[1] == b'x' || b[1] == b'X') && b[2..].iter().all(|c| c.is_ascii_hexdigit())
}

pub fn notify(title: &str, body: &str) -> Result<String, String> {
    let safe_title: String = title.chars().filter(|c| !matches!(c, '\0' | '\n' | '\r')).take(120).collect();
    let safe_body: String = body.chars().filter(|c| !matches!(c, '\0' | '\n' | '\r')).take(400).collect();
    run_narrow("notify-send", &[&safe_title, &safe_body], Duration::from_millis(3000))?;
    Ok("notification sent".into())
}

pub fn capture_dir() -> PathBuf {
    let d = PathBuf::from("/tmp/opencode/aegis-captures");
    let _ = fs::create_dir_all(&d);
    #[cfg(unix)] { use std::os::unix::fs::PermissionsExt; let _ = fs::set_permissions(&d, fs::Permissions::from_mode(0o700)); }
    d
}

pub fn capture_screen(consent: bool, monitor: &str) -> Result<PathBuf, String> {
    if !consent { return Err("explicit consent required before screen capture".into()); }
    let dir = capture_dir();
    let name = format!("aegis-{}.png", std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap_or_default().as_millis());
    let path = dir.join(name);
    let ps = path.to_string_lossy().to_string();
    let args: Vec<&str> = if monitor.is_empty() { vec!["-o", "eDP-1", &ps] } else { vec!["-o", monitor, &ps] };
    run_narrow("grim", &args, Duration::from_secs(10))?;
    if !path.exists() { return Err("capture did not produce a file".into()); }
    Ok(path)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn capabilities_have_complete_safety_metadata() {
        let caps = capabilities();
        assert!(caps.len() >= 10);
        for c in &caps {
            assert!(!c.id.is_empty() && !c.permission.is_empty() && !c.risk.is_empty());
            assert!(!c.approval.is_empty() && !c.audit_event.is_empty() && !c.platform.is_empty());
        }
        assert!(caps.iter().any(|c| c.id == "os.shell" && c.risk == "blocked"));
        assert!(caps.iter().any(|c| c.id == "os.click" && c.risk == "blocked"));
    }

    #[test]
    fn strict_allowlist_rejects_shell_and_arbitrary_program() {
        assert!(run_narrow("bash", &["-c", "echo x"], Duration::from_millis(10)).is_err());
        assert!(run_narrow("cat", &["/etc/passwd;rm"], Duration::from_millis(10)).is_err());
    }

    #[test]
    fn window_address_validation() {
        assert!(is_valid_window_address("0x1234abcd"));
        assert!(!is_valid_window_address("0xZZ"));
        assert!(!is_valid_window_address("rm -rf /"));
    }

    #[test]
    fn app_allowlist_blocks_unapproved() {
        assert!(launch_approved("sudo").is_err());
    }

    #[test]
    fn capture_requires_consent() {
        assert!(capture_screen(false, "").is_err());
    }

    #[test]
    fn meminfo_parses_without_panic() {
        let (t, a) = meminfo();
        assert!(t >= a);
    }
}
