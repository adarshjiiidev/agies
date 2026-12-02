//! Coordinate-grounded Screen Intelligence Pipeline for AEGIS.
//! Binds XDG Portal captures to monitor geometry, Tesseract TSV OCR regions,
//! secret redaction, freshness/staleness validation, and atomic overlay state.
//! Never mixes pixel/normalized/logical coordinates. Never fabricates OCR or AI.

use crate::hyprland;
use crate::portal;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::atomic::{AtomicBool, AtomicU64};
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};

pub const OVERLAY_STATE_PATH: &str = "/tmp/opencode/aegis-overlay-state.json";
pub const HIGHLIGHT_TTL_MS: u64 = 120_000;

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq)]
pub struct PixelRect {
    pub x: f64,
    pub y: f64,
    pub w: f64,
    pub h: f64,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq)]
pub struct NormalizedRect {
    pub x: f64,
    pub y: f64,
    pub w: f64,
    pub h: f64,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq)]
pub struct LogicalRect {
    pub x: f64,
    pub y: f64,
    pub w: f64,
    pub h: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct MonitorGeometry {
    pub name: String,
    pub x: i32,
    pub y: i32,
    pub logical_width: u32,
    pub logical_height: u32,
    pub scale: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScreenGeometry {
    pub monitor: MonitorGeometry,
    pub capture_width_px: u32,
    pub capture_height_px: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OcrRegion {
    pub region_id: String,
    pub capture_id: String,
    pub text: String,
    pub redacted: bool,
    pub confidence: f32,
    pub region_type: String, // text | heading | error | warning
    pub pixel_bbox: PixelRect,
    pub normalized_bbox: NormalizedRect,
    pub logical_bbox: LogicalRect,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HighlightTarget {
    pub target_id: String,
    pub label: String,
    pub description: String,
    pub reason: String,
    pub region_type: String,
    pub source_region_ids: Vec<String>,
    pub capture_id: String,
    pub normalized_bbox: NormalizedRect,
    pub logical_bbox: LogicalRect,
    pub confidence: f32,
    pub evidence: String,
    pub uncertainty: String,
    pub recommended_visual_action: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CaptureSession {
    pub capture_id: String,
    pub captured_at_ms: u64,
    pub image_path: String,
    pub geometry: ScreenGeometry,
    pub active_window: Value,
    pub regions: Vec<OcrRegion>,
    pub highlights: Vec<HighlightTarget>,
    pub highlight_mode: String, // guide | focus | explain | compare | find | clear
    pub redaction_count: usize,
    pub provider_status: String,
}

pub struct ScreenIntelState {
    pub seq: AtomicU64,
    pub cancelled: AtomicBool,
    pub current: Mutex<Option<CaptureSession>>,
    pub last_status: Mutex<String>,
}

impl Default for ScreenIntelState {
    fn default() -> Self {
        Self {
            seq: AtomicU64::new(0),
            cancelled: AtomicBool::new(false),
            current: Mutex::new(None),
            last_status: Mutex::new("idle".into()),
        }
    }
}

pub fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

pub fn parse_png_dimensions(path: &Path) -> Result<(u32, u32), String> {
    portal::validate_png_file(path)?;
    let bytes = fs::read(path).map_err(|e| format!("read PNG failed: {e}"))?;
    if bytes.len() < 24 || &bytes[12..16] != b"IHDR" {
        return Err("invalid PNG IHDR chunk".into());
    }
    let w = u32::from_be_bytes([bytes[16], bytes[17], bytes[18], bytes[19]]);
    let h = u32::from_be_bytes([bytes[20], bytes[21], bytes[22], bytes[23]]);
    if w == 0 || h == 0 || w > 16384 || h > 16384 {
        return Err(format!("invalid PNG dimensions {w}x{h}"));
    }
    Ok((w, h))
}

pub fn validate_normalized_bbox(b: NormalizedRect) -> Result<NormalizedRect, String> {
    if !b.x.is_finite() || !b.y.is_finite() || !b.w.is_finite() || !b.h.is_finite() {
        return Err("non-finite bounding box".into());
    }
    if b.w <= 0.0 || b.h <= 0.0 || b.x < 0.0 || b.y < 0.0 {
        return Err("negative or zero-area bounding box".into());
    }
    if b.x + b.w > 1.005 || b.y + b.h > 1.005 {
        return Err("bounding box exceeds image bounds".into());
    }
    if b.w * b.h > 0.90 {
        return Err("rejected accidental full-screen bounding box (>90% area)".into());
    }
    Ok(NormalizedRect {
        x: b.x.clamp(0.0, 1.0),
        y: b.y.clamp(0.0, 1.0),
        w: b.w.clamp(0.0, 1.0 - b.x.clamp(0.0, 1.0)),
        h: b.h.clamp(0.0, 1.0 - b.y.clamp(0.0, 1.0)),
    })
}

pub fn pixel_to_normalized(p: PixelRect, cap_w: u32, cap_h: u32) -> Result<NormalizedRect, String> {
    if cap_w == 0 || cap_h == 0 {
        return Err("zero capture dimensions".into());
    }
    let norm = NormalizedRect {
        x: (p.x / cap_w as f64).max(0.0),
        y: (p.y / cap_h as f64).max(0.0),
        w: p.w / cap_w as f64,
        h: p.h / cap_h as f64,
    };
    validate_normalized_bbox(norm)
}

pub fn normalized_to_logical(n: NormalizedRect, mon: &MonitorGeometry) -> LogicalRect {
    let lw = mon.logical_width as f64;
    let lh = mon.logical_height as f64;
    LogicalRect {
        x: (mon.x as f64 + n.x * lw).round(),
        y: (mon.y as f64 + n.y * lh).round(),
        w: (n.w * lw).round().max(4.0),
        h: (n.h * lh).round().max(4.0),
    }
}

pub fn focused_monitor_geometry() -> MonitorGeometry {
    let snap = hyprland::snapshot();
    if let Some(arr) = snap.monitors.as_array() {
        let mon = arr
            .iter()
            .find(|m| m.get("focused").and_then(|v| v.as_bool()) == Some(true))
            .or_else(|| arr.first());
        if let Some(m) = mon {
            let scale = m.get("scale").and_then(|v| v.as_f64()).unwrap_or(1.0).max(0.25);
            let raw_w = m.get("width").and_then(|v| v.as_u64()).unwrap_or(1920) as f64;
            let raw_h = m.get("height").and_then(|v| v.as_u64()).unwrap_or(1080) as f64;
            return MonitorGeometry {
                name: m.get("name").and_then(|v| v.as_str()).unwrap_or("eDP-1").to_string(),
                x: m.get("x").and_then(|v| v.as_i64()).unwrap_or(0) as i32,
                y: m.get("y").and_then(|v| v.as_i64()).unwrap_or(0) as i32,
                logical_width: (raw_w / scale).round() as u32,
                logical_height: (raw_h / scale).round() as u32,
                scale,
            };
        }
    }
    MonitorGeometry {
        name: "eDP-1".into(),
        x: 0,
        y: 0,
        logical_width: 1920,
        logical_height: 1080,
        scale: 1.0,
    }
}

fn classify_ocr_text(text: &str, px_h: f64) -> String {
    let low = text.to_ascii_lowercase();
    if low.contains("error") || low.contains("fatal") || low.contains("failed") || low.contains("exception") || low.contains("panic") {
        "error".into()
    } else if low.contains("warn") || low.contains("deprecated") || low.contains("caution") {
        "warning".into()
    } else if px_h >= 24.0 && text.len() <= 80 {
        "heading".into()
    } else {
        "text".into()
    }
}

pub fn group_tesseract_tsv(tsv: &str, capture_id: &str, geom: &ScreenGeometry) -> (Vec<OcrRegion>, usize) {
    type LineKey = (i32, i32, i32);
    struct Accum {
        words: Vec<String>,
        confs: Vec<f32>,
        min_x: f64,
        min_y: f64,
        max_x: f64,
        max_y: f64,
    }
    let mut lines: BTreeMap<LineKey, Accum> = BTreeMap::new();

    for (idx, row) in tsv.lines().enumerate() {
        if idx == 0 {
            continue;
        }
        let cols: Vec<&str> = row.split('\t').collect();
        if cols.len() < 12 {
            continue;
        }
        let text = cols[11].trim();
        if text.is_empty() {
            continue;
        }
        let block: i32 = cols[2].parse().unwrap_or(0);
        let par: i32 = cols[3].parse().unwrap_or(0);
        let line: i32 = cols[4].parse().unwrap_or(0);
        let x: f64 = cols[6].parse().unwrap_or(0.0);
        let y: f64 = cols[7].parse().unwrap_or(0.0);
        let w: f64 = cols[8].parse().unwrap_or(0.0);
        let h: f64 = cols[9].parse().unwrap_or(0.0);
        let conf: f32 = cols[10].parse().unwrap_or(-1.0);
        if w <= 0.0 || h <= 0.0 {
            continue;
        }

        let entry = lines.entry((block, par, line)).or_insert_with(|| Accum {
            words: Vec::new(),
            confs: Vec::new(),
            min_x: x,
            min_y: y,
            max_x: x + w,
            max_y: y + h,
        });
        entry.words.push(text.to_string());
        if conf >= 0.0 {
            entry.confs.push(conf);
        }
        entry.min_x = entry.min_x.min(x);
        entry.min_y = entry.min_y.min(y);
        entry.max_x = entry.max_x.max(x + w);
        entry.max_y = entry.max_y.max(y + h);
    }

    let mut regions = Vec::new();
    let mut total_redactions = 0usize;
    for (i, acc) in lines.into_values().enumerate() {
        let joined = acc.words.join(" ");
        let (redacted_text, rc) = portal::redact_secrets(&joined);
        total_redactions += rc;
        let px_rect = PixelRect {
            x: acc.min_x,
            y: acc.min_y,
            w: (acc.max_x - acc.min_x).max(1.0),
            h: (acc.max_y - acc.min_y).max(1.0),
        };
        let Ok(norm) = pixel_to_normalized(px_rect, geom.capture_width_px, geom.capture_height_px) else {
            continue;
        };
        let logical = normalized_to_logical(norm, &geom.monitor);
        let mean_conf = if acc.confs.is_empty() {
            0.0
        } else {
            acc.confs.iter().sum::<f32>() / acc.confs.len() as f32
        };
        regions.push(OcrRegion {
            region_id: format!("ocr-{i}"),
            capture_id: capture_id.to_string(),
            region_type: classify_ocr_text(&redacted_text, px_rect.h),
            text: redacted_text,
            redacted: rc > 0,
            confidence: mean_conf,
            pixel_bbox: px_rect,
            normalized_bbox: norm,
            logical_bbox: logical,
        });
    }
    (regions, total_redactions)
}

pub fn run_ocr_tsv(path: &Path, capture_id: &str, geom: &ScreenGeometry) -> Result<(Vec<OcrRegion>, usize), String> {
    if !path.starts_with(portal::capture_dir()) {
        return Err("OCR path must be inside aegis-captures temp dir".into());
    }
    let out = Command::new("tesseract")
        .arg(path)
        .args(["stdout", "--psm", "6", "tsv"])
        .output()
        .map_err(|e| format!("tesseract failed: {e}"))?;
    if !out.status.success() {
        return Err("tesseract exited non-zero".into());
    }
    let tsv = String::from_utf8_lossy(&out.stdout);
    Ok(group_tesseract_tsv(&tsv, capture_id, geom))
}

pub fn is_session_stale(session: &CaptureSession, current_mon: &MonitorGeometry, now: u64) -> bool {
    if now.saturating_sub(session.captured_at_ms) > HIGHLIGHT_TTL_MS {
        return true;
    }
    session.geometry.monitor.name != current_mon.name
        || session.geometry.monitor.logical_width != current_mon.logical_width
        || session.geometry.monitor.logical_height != current_mon.logical_height
        || session.geometry.monitor.x != current_mon.x
        || session.geometry.monitor.y != current_mon.y
}

pub fn build_find_highlights(session: &CaptureSession, query: &str, max_results: usize) -> Vec<HighlightTarget> {
    let q = query.trim().to_ascii_lowercase();
    if q.is_empty() {
        return Vec::new();
    }
    session
        .regions
        .iter()
        .filter(|r| r.text.to_ascii_lowercase().contains(&q))
        .take(max_results.clamp(1, 12))
        .enumerate()
        .map(|(idx, r)| HighlightTarget {
            target_id: format!("hl-{}-{}", session.capture_id, idx + 1),
            label: format!("#{} Match", idx + 1),
            description: format!("OCR match for '{}'", query.trim()),
            reason: "Exact case-insensitive OCR text match".into(),
            region_type: if r.region_type == "error" || r.region_type == "warning" {
                r.region_type.clone()
            } else {
                "user_requested_region".into()
            },
            source_region_ids: vec![r.region_id.clone()],
            capture_id: session.capture_id.clone(),
            normalized_bbox: r.normalized_bbox,
            logical_bbox: r.logical_bbox,
            confidence: (r.confidence / 100.0).clamp(0.0, 1.0),
            evidence: r.text.clone(),
            uncertainty: "OCR-grounded match only; semantic vision provider not configured".into(),
            recommended_visual_action: "highlight".into(),
        })
        .collect()
}

pub fn build_error_highlights(session: &CaptureSession, max_results: usize) -> Vec<HighlightTarget> {
    session
        .regions
        .iter()
        .filter(|r| r.region_type == "error" || r.region_type == "warning")
        .take(max_results.clamp(1, 10))
        .enumerate()
        .map(|(idx, r)| HighlightTarget {
            target_id: format!("err-{}-{}", session.capture_id, idx + 1),
            label: format!("#{} {}", idx + 1, if r.region_type == "error" { "Error" } else { "Warning" }),
            description: r.text.clone(),
            reason: "Matched error/warning keyword in OCR region".into(),
            region_type: r.region_type.clone(),
            source_region_ids: vec![r.region_id.clone()],
            capture_id: session.capture_id.clone(),
            normalized_bbox: r.normalized_bbox,
            logical_bbox: r.logical_bbox,
            confidence: (r.confidence / 100.0).clamp(0.0, 1.0),
            evidence: r.text.clone(),
            uncertainty: "Pattern-matched OCR text; semantic explanation requires configured vision/AI provider".into(),
            recommended_visual_action: "highlight".into(),
        })
        .collect()
}

pub fn write_overlay_state(session: Option<&CaptureSession>) -> Result<(), String> {
    let dir = PathBuf::from("/tmp/opencode");
    fs::create_dir_all(&dir).map_err(|e| format!("create overlay state dir failed: {e}"))?;
    let payload = match session {
        Some(s) => serde_json::json!({
            "active": !s.highlights.is_empty(),
            "capture_id": s.capture_id,
            "captured_at_ms": s.captured_at_ms,
            "ttl_ms": HIGHLIGHT_TTL_MS,
            "mode": s.highlight_mode,
            "monitor": s.geometry.monitor,
            "provider_status": s.provider_status,
            "highlights": s.highlights,
        }),
        None => serde_json::json!({
            "active": false,
            "capture_id": "",
            "captured_at_ms": 0,
            "ttl_ms": HIGHLIGHT_TTL_MS,
            "mode": "clear",
            "highlights": [],
        }),
    };
    let tmp = dir.join("aegis-overlay-state.json.tmp");
    fs::write(&tmp, serde_json::to_vec_pretty(&payload).map_err(|e| e.to_string())?)
        .map_err(|e| format!("write overlay temp failed: {e}"))?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = fs::set_permissions(&tmp, fs::Permissions::from_mode(0o600));
    }
    fs::rename(&tmp, OVERLAY_STATE_PATH).map_err(|e| format!("rename overlay state failed: {e}"))?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn converts_negative_origin_and_hidpi_scale() {
        let mon = MonitorGeometry {
            name: "DP-1".into(),
            x: -1920,
            y: 0,
            logical_width: 1920,
            logical_height: 1080,
            scale: 2.0,
        };
        let norm = pixel_to_normalized(PixelRect { x: 1920.0, y: 1080.0, w: 384.0, h: 108.0 }, 3840, 2160).unwrap();
        assert!((norm.x - 0.5).abs() < 1e-6);
        assert!((norm.y - 0.5).abs() < 1e-6);
        let logical = normalized_to_logical(norm, &mon);
        assert_eq!(logical.x, -960.0);
        assert_eq!(logical.y, 540.0);
        assert_eq!(logical.w, 192.0);
        assert_eq!(logical.h, 54.0);
    }

    #[test]
    fn rejects_invalid_and_fullscreen_bboxes() {
        assert!(validate_normalized_bbox(NormalizedRect { x: f64::NAN, y: 0.1, w: 0.1, h: 0.1 }).is_err());
        assert!(validate_normalized_bbox(NormalizedRect { x: -0.1, y: 0.1, w: 0.1, h: 0.1 }).is_err());
        assert!(validate_normalized_bbox(NormalizedRect { x: 0.0, y: 0.0, w: 0.99, h: 0.99 }).is_err());
        assert!(validate_normalized_bbox(NormalizedRect { x: 0.1, y: 0.1, w: 0.0, h: 0.1 }).is_err());
    }

    #[test]
    fn groups_tsv_into_redacted_ocr_regions() {
        let tsv = "level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n\
                   5\t1\t1\t1\t1\t1\t100\t200\t60\t20\t95\tError:\n\
                   5\t1\t1\t1\t1\t2\t170\t200\t120\t20\t91\tsk-1234567890abcdef1234\n";
        let geom = ScreenGeometry {
            monitor: MonitorGeometry { name: "eDP-1".into(), x: 0, y: 0, logical_width: 1920, logical_height: 1080, scale: 1.0 },
            capture_width_px: 1920,
            capture_height_px: 1080,
        };
        let (regions, rc) = group_tesseract_tsv(tsv, "cap-1", &geom);
        assert_eq!(regions.len(), 1);
        assert_eq!(rc, 1);
        assert!(regions[0].redacted);
        assert!(!regions[0].text.contains("sk-1234567890abcdef1234"));
        assert_eq!(regions[0].region_type, "error");
        assert_eq!(regions[0].logical_bbox.x, 100.0);
    }

    #[test]
    fn detects_stale_session_on_ttl_or_monitor_change() {
        let mon = MonitorGeometry { name: "eDP-1".into(), x: 0, y: 0, logical_width: 1920, logical_height: 1080, scale: 1.0 };
        let sess = CaptureSession {
            capture_id: "cap-1".into(),
            captured_at_ms: 1_000,
            image_path: String::new(),
            geometry: ScreenGeometry { monitor: mon.clone(), capture_width_px: 1920, capture_height_px: 1080 },
            active_window: Value::Null,
            regions: vec![],
            highlights: vec![],
            highlight_mode: "find".into(),
            redaction_count: 0,
            provider_status: "provider_not_configured".into(),
        };
        assert!(!is_session_stale(&sess, &mon, 5_000));
        assert!(is_session_stale(&sess, &mon, 1_000 + HIGHLIGHT_TTL_MS + 1));
        let moved = MonitorGeometry { x: 1920, ..mon };
        assert!(is_session_stale(&sess, &moved, 5_000));
    }
}
