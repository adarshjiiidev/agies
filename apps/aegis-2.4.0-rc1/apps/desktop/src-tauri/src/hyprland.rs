//! Dedicated HyprlandAdapter & safe Wayland interaction for AEGIS.
//! Read-only desktop/workspace awareness, XDG .desktop discovery,
//! allowlisted launch + focus-existing, and visual guide proposals.
//! No shell interpolation. No uinput/XTest input injection.

use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::BTreeMap;
use std::fs;
use std::path::PathBuf;
use std::process::Command;

pub const APP_ALLOWLIST: &[&str] = &[
    "aegis",
    "aegis-2.4.0-rc1",
    "aegis-native-companion",
    "jarvis-aegis",
    "kitty",
    "firefox",
    "google-chrome-stable",
    "code",
    "nautilus",
];

#[derive(Debug, Clone, Serialize)]
pub struct HyprlandSnapshot {
    pub available: bool,
    pub active_window: Value,
    pub active_workspace: Value,
    pub workspaces: Value,
    pub monitors: Value,
    pub client_count: usize,
    pub input_injection: &'static str,
}

#[derive(Debug, Clone, Serialize)]
pub struct DesktopAppEntry {
    pub id: String,
    pub name: String,
    pub icon: String,
    pub categories: Vec<String>,
    pub approved: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VisualGuideStep {
    pub step_number: u32,
    pub label: String,
    pub instruction: String,
    pub x: i32,
    pub y: i32,
    pub width: i32,
    pub height: i32,
}

fn hyprctl_json(args: &[&str]) -> Option<Value> {
    let out = Command::new("hyprctl").args(args).output().ok()?;
    if !out.status.success() {
        return None;
    }
    serde_json::from_slice::<Value>(&out.stdout).ok()
}

pub fn snapshot() -> HyprlandSnapshot {
    let active_window = hyprctl_json(&["activewindow", "-j"]);
    let active_workspace = hyprctl_json(&["activeworkspace", "-j"]).unwrap_or(Value::Null);
    let workspaces = hyprctl_json(&["workspaces", "-j"]).unwrap_or_else(|| Value::Array(vec![]));
    let monitors = hyprctl_json(&["monitors", "-j"]).unwrap_or_else(|| Value::Array(vec![]));
    let clients = hyprctl_json(&["clients", "-j"]);
    let client_count = clients.as_ref().and_then(|c| c.as_array()).map(|a| a.len()).unwrap_or(0);

    HyprlandSnapshot {
        available: active_window.is_some(),
        active_window: active_window.unwrap_or_else(|| serde_json::json!({"available": false})),
        active_workspace,
        workspaces,
        monitors,
        client_count,
        input_injection: "unsupported_on_current_compositor",
    }
}

pub fn parse_desktop_entry(id: &str, content: &str) -> Option<DesktopAppEntry> {
    let mut in_entry = false;
    let mut name = String::new();
    let mut icon = String::new();
    let mut categories = Vec::new();
    let mut no_display = false;
    let mut kind = String::new();

    for raw in content.lines() {
        let line = raw.trim();
        if line.starts_with('[') {
            in_entry = line == "[Desktop Entry]";
            continue;
        }
        if !in_entry || line.starts_with('#') || line.is_empty() {
            continue;
        }
        if let Some((k, v)) = line.split_once('=') {
            match k.trim() {
                "Type" => kind = v.trim().to_string(),
                "Name" if name.is_empty() => name = v.trim().to_string(),
                "Icon" => icon = v.trim().to_string(),
                "Categories" => {
                    categories = v.split(';').map(|s| s.trim().to_string()).filter(|s| !s.is_empty()).collect();
                }
                "NoDisplay" if v.trim().eq_ignore_ascii_case("true") => no_display = true,
                "Hidden" if v.trim().eq_ignore_ascii_case("true") => no_display = true,
                _ => {}
            }
        }
    }
    if kind != "Application" || no_display || name.is_empty() {
        return None;
    }
    let stem = id.trim_end_matches(".desktop");
    let approved = APP_ALLOWLIST.iter().any(|a| *a == stem || *a == id);
    Some(DesktopAppEntry {
        id: stem.to_string(),
        name,
        icon,
        categories,
        approved,
    })
}

pub fn discover_applications() -> Vec<DesktopAppEntry> {
    let mut dirs = vec![PathBuf::from("/usr/share/applications")];
    if let Some(home) = std::env::var_os("HOME") {
        dirs.push(PathBuf::from(home).join(".local/share/applications"));
    }
    let mut by_id: BTreeMap<String, DesktopAppEntry> = BTreeMap::new();
    for dir in dirs {
        let Ok(entries) = fs::read_dir(&dir) else { continue };
        for entry in entries.flatten() {
            let path = entry.path();
            if path.extension().and_then(|e| e.to_str()) != Some("desktop") {
                continue;
            }
            let Some(fname) = path.file_name().and_then(|f| f.to_str()) else { continue };
            if let Ok(content) = fs::read_to_string(&path) {
                if let Some(app) = parse_desktop_entry(fname, &content) {
                    by_id.insert(app.id.clone(), app);
                }
            }
        }
    }
    by_id.into_values().collect()
}

pub fn is_valid_workspace_id(ws: &str) -> bool {
    !ws.is_empty() && ws.len() <= 16 && ws.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
}

pub fn switch_workspace(ws: &str) -> Result<String, String> {
    if !is_valid_workspace_id(ws) {
        return Err("invalid workspace identifier".into());
    }
    let out = Command::new("hyprctl")
        .args(["dispatch", "workspace", ws])
        .output()
        .map_err(|e| format!("hyprctl failed: {e}"))?;
    Ok(String::from_utf8_lossy(&out.stdout).trim().to_string())
}

pub fn toggle_floating() -> Result<String, String> {
    let out = Command::new("hyprctl")
        .args(["dispatch", "togglefloating", ""])
        .output()
        .map_err(|e| format!("hyprctl failed: {e}"))?;
    Ok(String::from_utf8_lossy(&out.stdout).trim().to_string())
}

pub fn toggle_fullscreen() -> Result<String, String> {
    let out = Command::new("hyprctl")
        .args(["dispatch", "fullscreen", "1"])
        .output()
        .map_err(|e| format!("hyprctl failed: {e}"))?;
    Ok(String::from_utf8_lossy(&out.stdout).trim().to_string())
}

pub fn unsupported_input_action(action: &str) -> Result<String, String> {
    Err(format!("unsupported_on_current_compositor: '{action}' requires unsafe input injection; use visual_guide instead"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_desktop_entry_and_respects_nodisplay() {
        let ok = parse_desktop_entry("kitty.desktop", "[Desktop Entry]\nType=Application\nName=kitty\nIcon=kitty\nCategories=System;TerminalEmulator;\n").unwrap();
        assert_eq!(ok.id, "kitty");
        assert!(ok.approved);

        let hidden = parse_desktop_entry("secret.desktop", "[Desktop Entry]\nType=Application\nName=Hidden\nNoDisplay=true\n");
        assert!(hidden.is_none());
    }

    #[test]
    fn validates_workspace_ids() {
        assert!(is_valid_workspace_id("1"));
        assert!(is_valid_workspace_id("special"));
        assert!(!is_valid_workspace_id("1; rm -rf /"));
    }

    #[test]
    fn input_injection_is_explicitly_unsupported() {
        let err = unsupported_input_action("os.click").unwrap_err();
        assert!(err.contains("unsupported_on_current_compositor"));
    }
}
