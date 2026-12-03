//! Supervised JSON-lines stdio sidecar. It is a tool coordinator/assistant runtime,
//! NOT a second AEGIS authority. All privileged requests go to the FastAPI authority.
//! No unauthenticated TCP service. No secrets in logs.

use serde_json::{json, Value};
use std::collections::HashMap;
use std::io::{BufRead, BufReader, Write};
use std::path::PathBuf;
use std::process::{Child, ChildStdin, Command, Stdio};
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::mpsc::{self, Sender};
use std::sync::Mutex;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

use tauri::{AppHandle, Emitter, Manager};

pub const BACKOFF: [u64; 3] = [1, 3, 10];
pub const CRASH_WINDOW: Duration = Duration::from_secs(300);
pub const REQUEST_TIMEOUT: Duration = Duration::from_secs(30);

pub struct SidecarState {
    pub stdin: Mutex<Option<ChildStdin>>,
    pub child: Mutex<Option<Child>>,
    pub generation: AtomicUsize,
    pub health: AtomicBool,
    pub pending: Mutex<HashMap<String, Sender<Value>>>,
    pub crashes: Mutex<Vec<Instant>>,
    pub quitting: AtomicBool,
    pub seq: AtomicUsize,
}

impl Default for SidecarState {
    fn default() -> Self {
        Self {
            stdin: Mutex::new(None), child: Mutex::new(None), generation: AtomicUsize::new(0),
            health: AtomicBool::new(false), pending: Mutex::new(HashMap::new()),
            crashes: Mutex::new(Vec::new()), quitting: AtomicBool::new(false), seq: AtomicUsize::new(0),
        }
    }
}

fn script_path(app: &AppHandle) -> Result<PathBuf, String> {
    let resource = app.path().resource_dir().map_err(|e| e.to_string())?.join("sidecar").join("aegis-sidecar.mjs");
    if resource.exists() { return Ok(resource); }
    let dev = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("..").join("sidecar").join("aegis-sidecar.mjs");
    if dev.exists() { return Ok(dev); }
    Err("sidecar script not found".into())
}

fn node_binary() -> String { std::env::var("AEGIS_NODE").unwrap_or_else(|_| "node".into()) }

pub fn spawn_sidecar(app: &AppHandle) -> Result<(), String> {
    let state = app.state::<SidecarState>();
    if state.quitting.load(Ordering::SeqCst) { return Ok(()); }
    let gen = state.generation.fetch_add(1, Ordering::SeqCst) + 1;
    let script = script_path(app)?;
    let mut cmd = Command::new(node_binary());
    cmd.arg(&script)
        .env("AEGIS_SIDECAR_MODE", "stdio")
        .env("AEGIS_API_URL", std::env::var("AEGIS_API_URL").unwrap_or_else(|_| "http://127.0.0.1:8770".into()))
        .env("AEGIS_DATA_DIR", std::env::var("AEGIS_DATA_DIR").unwrap_or_else(|_| {
            PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../../..").join(".aegis").to_string_lossy().to_string()
        }))
        .stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::null());
    let mut child = cmd.spawn().map_err(|e| format!("sidecar spawn failed: {e}"))?;
    let stdin = child.stdin.take().ok_or("sidecar stdin unavailable")?;
    let stdout = child.stdout.take().ok_or("sidecar stdout unavailable")?;
    *state.stdin.lock().unwrap() = Some(stdin);
    *state.child.lock().unwrap() = Some(child);
    state.health.store(false, Ordering::SeqCst);

    let app2 = app.clone();
    std::thread::spawn(move || {
        let reader = BufReader::new(stdout);
        for line in reader.lines() {
            let Ok(line) = line else { break };
            let Ok(msg) = serde_json::from_str::<Value>(&line) else { continue };
            let st = app2.state::<SidecarState>();
            if st.generation.load(Ordering::SeqCst) != gen { break; }
            if msg.get("type").and_then(|v| v.as_str()) == Some("response") {
                if let Some(id) = msg.get("id").and_then(|v| v.as_str()) {
                    if let Some(tx) = st.pending.lock().unwrap().remove(id) { let _ = tx.send(msg); }
                }
                continue;
            }
            if msg.get("event").and_then(|v| v.as_str()) == Some("ready") {
                st.health.store(true, Ordering::SeqCst);
            }
            if let Some(ev_name) = msg.get("event").and_then(|v| v.as_str()) {
                if ev_name.starts_with("agent.") {
                    let _ = app2.emit("agent-event", &msg);
                    let pm = app2.state::<crate::presence::PresenceManager>();
                    let p_state = match ev_name {
                        "agent.run_started" | "agent.progress" | "agent.assistant_delta" => Some(crate::presence::SidekickPresence::Thinking),
                        "agent.tool_started" | "agent.subagent_started" => Some(crate::presence::SidekickPresence::ToolRunning),
                        "agent.approval_required" => Some(crate::presence::SidekickPresence::WaitingForUser),
                        "agent.run_completed" | "agent.run_cancelled" => Some(crate::presence::SidekickPresence::Idle),
                        "agent.run_failed" => Some(crate::presence::SidekickPresence::Error),
                        _ => None,
                    };
                    if let Some(ps) = p_state {
                        let snap = pm.set_presence(ps, None);
                        let _ = app2.emit("presence-state", &snap);
                    }
                    if let Some(txt) = msg.get("data").and_then(|d| d.get("text").or_else(|| d.get("tool"))).and_then(|v| v.as_str()) {
                        let b_kind = if ev_name == "agent.tool_started" { Some("tool".to_string()) } else { Some("thought".to_string()) };
                        let snap = pm.set_bubble(b_kind, Some(txt.to_string()));
                        let _ = app2.emit("presence-state", &snap);
                    } else if matches!(ev_name, "agent.run_completed" | "agent.run_cancelled" | "agent.run_failed") {
                        let snap = pm.set_bubble(None, None);
                        let _ = app2.emit("presence-state", &snap);
                    }
                }
            }
            let _ = app2.emit("sidecar-event", &msg);
        }
        let st = app2.state::<SidecarState>();
        st.health.store(false, Ordering::SeqCst);
        if st.quitting.load(Ordering::SeqCst) || st.generation.load(Ordering::SeqCst) != gen { return; }
        let mut crashes = st.crashes.lock().unwrap();
        let now = Instant::now();
        crashes.retain(|t| now.duration_since(*t) < CRASH_WINDOW);
        crashes.push(now);
        let attempt = crashes.len();
        if attempt > BACKOFF.len() {
            let _ = app2.emit("sidecar-event", json!({"event":"failed","detail":"sidecar exceeded restart budget"}));
            return;
        }
        let secs = BACKOFF[attempt - 1];
        std::thread::sleep(Duration::from_secs(secs));
        let h = app2.clone();
        let h2 = h.clone();
        let _ = h.run_on_main_thread(move || { let _ = spawn_sidecar(&h2); });
    });
    Ok(())
}

pub fn next_request_id(state: &SidecarState) -> String {
    let n = state.seq.fetch_add(1, Ordering::SeqCst);
    let ms = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_millis();
    format!("r-{ms}-{n}")
}

pub fn send_request(app: &AppHandle, method: &str, params: Value, timeout: Duration) -> Result<Value, String> {
    let state = app.state::<SidecarState>();
    if !state.health.load(Ordering::SeqCst) { return Err("sidecar unavailable".into()); }
    let id = next_request_id(&state);
    let (tx, rx) = mpsc::channel();
    state.pending.lock().unwrap().insert(id.clone(), tx);
    let line = format!("{}\n", json!({"type":"request","id":id,"method":method,"params":params}));
    {
        let mut guard = state.stdin.lock().unwrap();
        let stdin = guard.as_mut().ok_or("sidecar stdin unavailable")?;
        stdin.write_all(line.as_bytes()).map_err(|e| e.to_string())?;
        stdin.flush().map_err(|e| e.to_string())?;
    }
    let out = rx.recv_timeout(timeout);
    state.pending.lock().unwrap().remove(&id);
    let v = out.map_err(|_| format!("sidecar request {id} timed out"))?;
    if v.get("ok").and_then(|b| b.as_bool()).unwrap_or(false) {
        Ok(v.get("result").cloned().unwrap_or(Value::Null))
    } else {
        Err(v.get("error").and_then(|e| e.as_str()).unwrap_or("sidecar error").to_string())
    }
}

pub fn cancel_request(app: &AppHandle, id: &str) -> Result<(), String> {
    let state = app.state::<SidecarState>();
    let mut guard = state.stdin.lock().unwrap();
    let stdin = guard.as_mut().ok_or("sidecar stdin unavailable")?;
    writeln!(stdin, "{}", json!({"type":"cancel","id":id})).map_err(|e| e.to_string())
}

pub fn stop_sidecar(app: &AppHandle) {
    let state = app.state::<SidecarState>();
    state.quitting.store(true, Ordering::SeqCst);
    if let Some(mut stdin) = state.stdin.lock().unwrap().take() {
        let _ = writeln!(stdin, "{}", json!({"type":"shutdown"}));
        let _ = stdin.flush();
    }
    if let Some(mut child) = state.child.lock().unwrap().take() { let _ = child.kill(); let _ = child.wait(); }
    state.health.store(false, Ordering::SeqCst);
}

pub fn restart_sidecar(app: &AppHandle) -> Result<(), String> {
    stop_sidecar(app);
    let state = app.state::<SidecarState>();
    state.quitting.store(false, Ordering::SeqCst);
    spawn_sidecar(app)
}

pub fn parse_line(line: &str) -> Option<Value> { serde_json::from_str(line).ok() }

pub fn restart_decision(recent_crashes: usize) -> Option<Duration> {
    if recent_crashes == 0 || recent_crashes > BACKOFF.len() { return None; }
    Some(Duration::from_secs(BACKOFF[recent_crashes - 1]))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn jsonl_parse_and_ignore_garbage() {
        assert!(parse_line("{\"type\":\"response\",\"id\":\"r1\",\"ok\":true}").is_some());
        assert!(parse_line("not json").is_none());
    }

    #[test]
    fn bounded_backoff() {
        assert_eq!(restart_decision(1), Some(Duration::from_secs(1)));
        assert_eq!(restart_decision(3), Some(Duration::from_secs(10)));
        assert_eq!(restart_decision(4), None);
    }

    #[test]
    fn ids_are_unique() {
        let s = SidecarState::default();
        assert_ne!(next_request_id(&s), next_request_id(&s));
    }
}
