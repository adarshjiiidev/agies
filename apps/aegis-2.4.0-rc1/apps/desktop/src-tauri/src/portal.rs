//! XDG Desktop Portal screen capture, image validation, optional OCR,
//! and secret redaction for AEGIS native companion.
//! Ephemeral 0700 storage only. Never logs image bytes.

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};

const MAX_IMAGE_BYTES: u64 = 25 * 1024 * 1024; // 25 MiB

#[derive(Debug, Clone, Serialize)]
pub struct PortalStatus {
    pub portal_available: bool,
    pub ocr_available: bool,
    pub ocr_engine: Option<String>,
    pub vision_provider_status: &'static str,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PortalCaptureResult {
    pub ok: bool,
    pub status: String,
    pub path: Option<String>,
    pub bytes: Option<u64>,
    pub error: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct OcrWord {
    pub text: String,
    pub confidence: f32,
    pub x: i32,
    pub y: i32,
    pub w: i32,
    pub h: i32,
}

#[derive(Debug, Clone, Serialize)]
pub struct OcrResult {
    pub ok: bool,
    pub redacted_text: String,
    pub redaction_count: usize,
    pub words: Vec<OcrWord>,
}

pub fn capture_dir() -> PathBuf {
    let d = PathBuf::from("/tmp/opencode/aegis-captures");
    let _ = fs::create_dir_all(&d);
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = fs::set_permissions(&d, fs::Permissions::from_mode(0o700));
    }
    d
}

pub fn portal_status() -> PortalStatus {
    let portal_ok = Command::new("gdbus")
        .args([
            "introspect", "--session",
            "--dest", "org.freedesktop.portal.Desktop",
            "--object-path", "/org/freedesktop/portal/desktop",
        ])
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status()
        .map(|s| s.success())
        .unwrap_or(false);

    let tesseract_ok = Command::new("tesseract")
        .arg("--version")
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status()
        .map(|s| s.success())
        .unwrap_or(false);

    PortalStatus {
        portal_available: portal_ok,
        ocr_available: tesseract_ok,
        ocr_engine: if tesseract_ok { Some("tesseract".into()) } else { None },
        vision_provider_status: "provider_not_configured",
    }
}

pub fn validate_png_file(path: &Path) -> Result<u64, String> {
    let meta = fs::metadata(path).map_err(|e| format!("missing capture: {e}"))?;
    let len = meta.len();
    if len < 8 || len > MAX_IMAGE_BYTES {
        return Err(format!("image size {len} outside allowed bounds (8..={MAX_IMAGE_BYTES})"));
    }
    let bytes = fs::read(path).map_err(|e| format!("read capture failed: {e}"))?;
    const PNG_MAGIC: &[u8] = b"\x89PNG\r\n\x1a\n";
    if !bytes.starts_with(PNG_MAGIC) {
        return Err("invalid PNG header".into());
    }
    Ok(len)
}

/// Redact API keys, Bearer tokens, PEM blocks, and key=value secrets from extracted text.
pub fn redact_secrets(input: &str) -> (String, usize) {
    let mut count = 0usize;
    let mut out_lines = Vec::new();
    let mut in_pem = false;

    for line in input.lines() {
        if line.contains("-----BEGIN ") && line.contains("PRIVATE KEY-----") {
            in_pem = true;
            count += 1;
            out_lines.push("[REDACTED_PRIVATE_KEY]".to_string());
            continue;
        }
        if in_pem {
            if line.contains("-----END ") {
                in_pem = false;
            }
            continue;
        }

        let mut tokens: Vec<String> = Vec::new();
        for tok in line.split_whitespace() {
            let t = tok.trim_matches(|c: char| matches!(c, '"' | '\'' | ',' | ';'));
            let is_secret = t.starts_with("AIza") && t.len() >= 20
                || t.starts_with("sk-") && t.len() >= 16
                || t.starts_with("ghp_") && t.len() >= 16
                || t.starts_with("xoxb-") && t.len() >= 16
                || (t.len() >= 24 && t.starts_with("eyJ") && t.contains('.'));
            if is_secret {
                count += 1;
                tokens.push("[REDACTED_SECRET]".to_string());
            } else if let Some((k, _v)) = t.split_once('=') {
                let kl = k.to_ascii_lowercase();
                if kl.contains("token") || kl.contains("secret") || kl.contains("password") || kl.contains("api_key") {
                    count += 1;
                    tokens.push(format!("{k}=[REDACTED]"));
                } else {
                    tokens.push(tok.to_string());
                }
            } else {
                tokens.push(tok.to_string());
            }
        }
        out_lines.push(tokens.join(" "));
    }

    (out_lines.join("\n"), count)
}

pub fn extract_ocr(path: &Path) -> Result<OcrResult, String> {
    if !path.starts_with(capture_dir()) {
        return Err("OCR path must be inside aegis-captures temp dir".into());
    }
    validate_png_file(path)?;
    let out = Command::new("tesseract")
        .arg(path)
        .args(["stdout", "--psm", "6", "tsv"])
        .output()
        .map_err(|e| format!("tesseract failed: {e}"))?;
    if !out.status.success() {
        return Err("tesseract exited non-zero".into());
    }
    let tsv = String::from_utf8_lossy(&out.stdout);
    let mut words = Vec::new();
    let mut raw_text = Vec::new();
    for (idx, line) in tsv.lines().enumerate() {
        if idx == 0 {
            continue; // header
        }
        let cols: Vec<&str> = line.split('\t').collect();
        if cols.len() >= 12 {
            let text = cols[11].trim();
            if text.is_empty() {
                continue;
            }
            let conf: f32 = cols[10].parse().unwrap_or(-1.0);
            let x: i32 = cols[6].parse().unwrap_or(0);
            let y: i32 = cols[7].parse().unwrap_or(0);
            let w: i32 = cols[8].parse().unwrap_or(0);
            let h: i32 = cols[9].parse().unwrap_or(0);
            let (red_word, _) = redact_secrets(text);
            raw_text.push(red_word.clone());
            words.push(OcrWord { text: red_word, confidence: conf, x, y, w, h });
        }
    }
    let (redacted_text, redaction_count) = redact_secrets(&raw_text.join(" "));
    Ok(OcrResult {
        ok: true,
        redacted_text,
        redaction_count,
        words,
    })
}

pub fn capture_via_portal(script_path: &Path, consent: bool, interactive: bool) -> Result<PortalCaptureResult, String> {
    if !consent {
        return Err("permission_denied: explicit user consent required before screen capture".into());
    }
    let mut cmd = Command::new("/usr/bin/python3");
    cmd.arg(script_path);
    if interactive {
        cmd.arg("--interactive");
    }
    let out = cmd.output().map_err(|e| format!("portal helper failed: {e}"))?;
    let stdout = String::from_utf8_lossy(&out.stdout);
    let parsed: PortalCaptureResult = serde_json::from_str(stdout.trim())
        .map_err(|e| format!("portal helper returned invalid JSON: {e}"))?;
    if parsed.ok {
        if let Some(ref p) = parsed.path {
            validate_png_file(Path::new(p))?;
        }
    }
    Ok(parsed)
}

pub fn cleanup_capture(path: &str) -> Result<(), String> {
    let p = Path::new(path);
    if !p.starts_with(capture_dir()) {
        return Err("refusing to delete file outside aegis-captures temp dir".into());
    }
    if p.exists() {
        fs::remove_file(p).map_err(|e| format!("cleanup failed: {e}"))?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn redacts_api_keys_tokens_and_pem() {
        let sample = "Authorization: sk-1234567890abcdef1234\nAIzaSyDummyKey1234567890abcd\napi_key=supersecret123\n-----BEGIN RSA PRIVATE KEY-----\nMIIE...\n-----END RSA PRIVATE KEY-----\nhello world";
        let (redacted, count) = redact_secrets(sample);
        assert!(count >= 4);
        assert!(!redacted.contains("sk-1234567890abcdef1234"));
        assert!(!redacted.contains("AIzaSyDummyKey1234567890abcd"));
        assert!(!redacted.contains("supersecret123"));
        assert!(!redacted.contains("MIIE..."));
        assert!(redacted.contains("hello world"));
    }

    #[test]
    fn portal_capture_requires_consent() {
        let err = capture_via_portal(Path::new("/nonexistent"), false, false).unwrap_err();
        assert!(err.contains("permission_denied"));
    }

    #[test]
    fn cleanup_blocks_outside_temp_dir() {
        assert!(cleanup_capture("/etc/hosts").is_err());
    }
}
