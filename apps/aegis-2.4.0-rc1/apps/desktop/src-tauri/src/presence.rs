//! Authoritative Sidekick Presence State Machine for AEGIS.
//! Single source of truth owned by the native host; frontend & QML subscribe
//! to real transitions. Generation-guarded against stale show/hide timers.

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};

pub const PRESENCE_STATE_PATH: &str = "/tmp/opencode/aegis-presence-state.json";

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum SidekickPresence {
    Hidden,
    Appearing,
    Idle,
    Summoned,
    Listening,
    Transcribing,
    Thinking,
    ToolRunning,
    ScreenAnalyzing,
    ScreenSelecting,
    Drawing,
    ScreenCapturing,
    ScreenHighlighting,
    ScreenExplaining,
    AwaitingScreenInput,
    Paused,
    Speaking,
    WaitingForUser,
    Leaving,
    Error,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SidekickState {
    pub presence: SidekickPresence,
    pub generation: u64,
    pub visible: bool,
    pub working: bool,
    pub listening: bool,
    pub speaking: bool,
    pub popup_visible: bool,
    pub waiting_for_approval: bool,
    pub pinned: bool,
    pub rms_level: f32,
    pub session_id: Option<String>,
    pub active_turn_id: Option<String>,
    pub active_screen_capture_id: Option<String>,
    pub target_monitor: Option<String>,
    pub anchor_mode: String,
    pub bubble_kind: Option<String>,
    pub bubble_text: Option<String>,
    pub tool_label: Option<String>,
    pub cursor_x: Option<f64>,
    pub cursor_y: Option<f64>,
    pub fullscreen_app_active: bool,
    pub selection_mode: String,
    pub last_activity_at_ms: u64,
}

impl Default for SidekickState {
    fn default() -> Self {
        Self {
            presence: SidekickPresence::Hidden,
            generation: 0,
            visible: false,
            working: false,
            listening: false,
            speaking: false,
            popup_visible: false,
            waiting_for_approval: false,
            pinned: false,
            rms_level: 0.0,
            session_id: None,
            active_turn_id: None,
            active_screen_capture_id: None,
            target_monitor: None,
            anchor_mode: "active_monitor".into(),
            bubble_kind: None,
            bubble_text: None,
            tool_label: None,
            cursor_x: None,
            cursor_y: None,
            fullscreen_app_active: false,
            selection_mode: "passive".into(),
            last_activity_at_ms: now_ms(),
        }
    }
}

pub struct PresenceManager {
    pub inner: Mutex<SidekickState>,
}

impl Default for PresenceManager {
    fn default() -> Self {
        Self {
            inner: Mutex::new(SidekickState::default()),
        }
    }
}

pub fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

impl PresenceManager {
    pub fn snapshot(&self) -> SidekickState {
        self.inner.lock().unwrap().clone()
    }

    pub fn summon(&self, monitor: Option<String>) -> SidekickState {
        let mut st = self.inner.lock().unwrap();
        st.generation += 1;
        st.presence = SidekickPresence::Summoned;
        st.visible = true;
        st.popup_visible = true;
        if monitor.is_some() {
            st.target_monitor = monitor;
        }
        st.last_activity_at_ms = now_ms();
        let snap = st.clone();
        drop(st);
        let _ = write_presence_file(&snap);
        snap
    }

    pub fn dismiss(&self) -> SidekickState {
        let mut st = self.inner.lock().unwrap();
        st.generation += 1;
        st.presence = SidekickPresence::Hidden;
        st.visible = false;
        st.popup_visible = false;
        st.listening = false;
        st.speaking = false;
        st.rms_level = 0.0;
        st.last_activity_at_ms = now_ms();
        let snap = st.clone();
        drop(st);
        let _ = write_presence_file(&snap);
        snap
    }

    pub fn set_presence(&self, presence: SidekickPresence, rms: Option<f32>) -> SidekickState {
        let mut st = self.inner.lock().unwrap();
        st.generation += 1;
        st.presence = presence;
        st.visible = presence != SidekickPresence::Hidden;
        st.listening = presence == SidekickPresence::Listening;
        st.speaking = presence == SidekickPresence::Speaking;
        st.working = matches!(
            presence,
            SidekickPresence::Transcribing
                | SidekickPresence::Thinking
                | SidekickPresence::ToolRunning
                | SidekickPresence::ScreenAnalyzing
                | SidekickPresence::ScreenCapturing
                | SidekickPresence::ScreenHighlighting
                | SidekickPresence::ScreenExplaining
        );
        st.waiting_for_approval = matches!(
            presence,
            SidekickPresence::WaitingForUser | SidekickPresence::AwaitingScreenInput
        );
        if let Some(r) = rms {
            st.rms_level = r.clamp(0.0, 1.0);
        } else if !st.listening {
            st.rms_level = 0.0;
        }
        st.last_activity_at_ms = now_ms();
        let snap = st.clone();
        drop(st);
        let _ = write_presence_file(&snap);
        snap
    }

    pub fn set_popup_visible(&self, popup_visible: bool) -> SidekickState {
        let mut st = self.inner.lock().unwrap();
        st.generation += 1;
        st.popup_visible = popup_visible;
        if popup_visible {
            st.visible = true;
            if st.presence == SidekickPresence::Hidden {
                st.presence = SidekickPresence::Summoned;
            }
        } else if !st.working && !st.listening && !st.speaking && !st.pinned {
            st.presence = SidekickPresence::Hidden;
            st.visible = false;
        }
        st.last_activity_at_ms = now_ms();
        let snap = st.clone();
        drop(st);
        let _ = write_presence_file(&snap);
        snap
    }

    /// Generation-guarded auto-hide. Never hides if stale generation or busy.
    pub fn try_auto_hide(&self, expected_gen: u64, idle_timeout_ms: u64, now: u64) -> bool {
        let mut st = self.inner.lock().unwrap();
        if st.generation != expected_gen {
            return false;
        }
        if st.working || st.listening || st.speaking || st.waiting_for_approval || st.pinned || st.popup_visible {
            return false;
        }
        if now.saturating_sub(st.last_activity_at_ms) < idle_timeout_ms {
            return false;
        }
        st.generation += 1;
        st.presence = SidekickPresence::Hidden;
        st.visible = false;
        let snap = st.clone();
        drop(st);
        let _ = write_presence_file(&snap);
        true
    }

    pub fn set_bubble(&self, kind: Option<String>, text: Option<String>) -> SidekickState {
        let mut st = self.inner.lock().unwrap();
        st.generation += 1;
        st.bubble_kind = kind;
        st.bubble_text = text.map(|s| s.chars().take(280).collect());
        st.last_activity_at_ms = now_ms();
        let snap = st.clone();
        drop(st);
        let _ = write_presence_file(&snap);
        snap
    }

    pub fn set_selection_mode(&self, mode: &str, monitor: Option<String>) -> SidekickState {
        let mut st = self.inner.lock().unwrap();
        st.generation += 1;
        st.selection_mode = mode.to_string();
        if monitor.is_some() {
            st.target_monitor = monitor;
        }
        st.visible = true;
        st.presence = match mode {
            "selecting" => SidekickPresence::ScreenSelecting,
            "drawing" => SidekickPresence::Drawing,
            "capturing" => SidekickPresence::ScreenCapturing,
            _ => SidekickPresence::Idle,
        };
        st.working = mode == "capturing";
        st.last_activity_at_ms = now_ms();
        let snap = st.clone();
        drop(st);
        let _ = write_presence_file(&snap);
        snap
    }

    pub fn set_cursor_pos(&self, x: Option<f64>, y: Option<f64>) -> SidekickState {
        let mut st = self.inner.lock().unwrap();
        st.cursor_x = x;
        st.cursor_y = y;
        let snap = st.clone();
        drop(st);
        let _ = write_presence_file(&snap);
        snap
    }

    pub fn set_fullscreen_app(&self, active: bool) -> SidekickState {
        let mut st = self.inner.lock().unwrap();
        if st.fullscreen_app_active == active {
            return st.clone();
        }
        st.fullscreen_app_active = active;
        if active && st.presence != SidekickPresence::Hidden && !st.working && !st.listening {
            st.presence = SidekickPresence::Paused;
        } else if !active && st.presence == SidekickPresence::Paused {
            st.presence = SidekickPresence::Idle;
        }
        let snap = st.clone();
        drop(st);
        let _ = write_presence_file(&snap);
        snap
    }
}

pub fn ensure_safe_ipc_dir(dir: &PathBuf) -> Result<(), String> {
    if let Ok(meta) = fs::symlink_metadata(dir) {
        if meta.file_type().is_symlink() {
            return Err("refusing symlink IPC directory".into());
        }
    } else {
        fs::create_dir_all(dir).map_err(|e| format!("create IPC dir failed: {e}"))?;
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            let _ = fs::set_permissions(dir, fs::Permissions::from_mode(0o700));
        }
    }
    Ok(())
}

pub fn write_presence_file(state: &SidekickState) -> Result<(), String> {
    let dir = PathBuf::from("/tmp/opencode");
    ensure_safe_ipc_dir(&dir)?;
    let tmp = dir.join("aegis-presence-state.json.tmp");
    if let Ok(meta) = fs::symlink_metadata(&tmp) {
        if meta.file_type().is_symlink() {
            return Err("refusing symlink temp file".into());
        }
    }
    let bytes = serde_json::to_vec_pretty(state).map_err(|e| e.to_string())?;
    fs::write(&tmp, bytes).map_err(|e| format!("write presence temp failed: {e}"))?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = fs::set_permissions(&tmp, fs::Permissions::from_mode(0o600));
    }
    fs::rename(&tmp, PRESENCE_STATE_PATH).map_err(|e| format!("rename presence file failed: {e}"))?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rapid_show_hide_show_resolves_visible_and_rejects_stale_timer() {
        let mgr = PresenceManager::default();
        let s1 = mgr.summon(Some("eDP-1".into()));
        assert!(s1.visible);
        let _s2 = mgr.dismiss();
        let s3 = mgr.summon(Some("eDP-1".into()));
        assert!(s3.visible);
        // Stale timer from s1 must not hide s3
        assert_eq!(mgr.try_auto_hide(s1.generation, 0, now_ms() + 10_000), false);
        assert!(mgr.snapshot().visible);
    }

    #[test]
    fn rapid_hide_show_hide_resolves_hidden() {
        let mgr = PresenceManager::default();
        mgr.summon(None);
        let s = mgr.dismiss();
        assert!(!s.visible);
        assert_eq!(s.presence, SidekickPresence::Hidden);
    }

    #[test]
    fn auto_hide_blocked_while_working_listening_speaking_or_waiting() {
        let mgr = PresenceManager::default();
        for p in [
            SidekickPresence::Thinking,
            SidekickPresence::ToolRunning,
            SidekickPresence::Listening,
            SidekickPresence::Speaking,
            SidekickPresence::WaitingForUser,
        ] {
            let st = mgr.set_presence(p, None);
            assert_eq!(mgr.try_auto_hide(st.generation, 0, now_ms() + 100_000), false);
        }
    }
}
