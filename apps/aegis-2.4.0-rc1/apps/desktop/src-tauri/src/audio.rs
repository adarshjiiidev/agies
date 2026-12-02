//! PipeWire / WirePlumber audio device discovery, push-to-talk capture,
//! and interruptible playback for AEGIS native companion.
//! No continuous background recording. No raw audio in logs.

use serde::Serialize;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

#[derive(Debug, Clone, Serialize)]
pub struct AudioDevice {
    pub id: u32,
    pub name: String,
    pub is_default: bool,
    pub kind: String, // "sink" | "source"
    pub volume: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct AudioEnvironment {
    pub pipewire_active: bool,
    pub wireplumber_active: bool,
    pub sinks: Vec<AudioDevice>,
    pub sources: Vec<AudioDevice>,
    pub default_sink: Option<AudioDevice>,
    pub default_source: Option<AudioDevice>,
    pub recording: bool,
    pub playing: bool,
    pub stt_provider_status: &'static str,
    pub tts_provider_status: &'static str,
}

#[derive(Debug, Clone, Serialize)]
pub struct CaptureResult {
    pub ok: bool,
    pub path: String,
    pub bytes: u64,
    pub duration_ms: u64,
    pub empty: bool,
    pub stt_status: &'static str,
}

pub struct AudioState {
    pub recording: AtomicBool,
    pub playing: AtomicBool,
    pub record_child: Mutex<Option<Child>>,
    pub record_path: Mutex<Option<PathBuf>>,
    pub record_started: Mutex<Option<Instant>>,
    pub play_child: Mutex<Option<Child>>,
}

impl Default for AudioState {
    fn default() -> Self {
        Self {
            recording: AtomicBool::new(false),
            playing: AtomicBool::new(false),
            record_child: Mutex::new(None),
            record_path: Mutex::new(None),
            record_started: Mutex::new(None),
            play_child: Mutex::new(None),
        }
    }
}

pub fn audio_dir() -> PathBuf {
    let d = PathBuf::from("/tmp/opencode/aegis-audio");
    let _ = fs::create_dir_all(&d);
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = fs::set_permissions(&d, fs::Permissions::from_mode(0o700));
    }
    d
}

/// Parse `wpctl status` Audio Sinks and Sources cleanly without shell invocation.
pub fn parse_wpctl_status(output: &str) -> (Vec<AudioDevice>, Vec<AudioDevice>) {
    let mut sinks = Vec::new();
    let mut sources = Vec::new();
    let mut in_audio = false;
    let mut section = "";

    for raw in output.lines() {
        let trimmed = raw.trim();
        if trimmed == "Audio" {
            in_audio = true;
            continue;
        }
        if trimmed == "Video" || trimmed == "Settings" {
            in_audio = false;
            continue;
        }
        if !in_audio {
            continue;
        }
        if trimmed.contains("Sinks:") {
            section = "sink";
            continue;
        }
        if trimmed.contains("Sources:") {
            section = "source";
            continue;
        }
        if trimmed.contains("Filters:") || trimmed.contains("Streams:") || trimmed.contains("Devices:") {
            section = "";
            continue;
        }
        if section.is_empty() {
            continue;
        }
        // Strip box-drawing prefixes (`│`, `├─`, `└─`, `*`)
        let cleaned = raw
            .trim_start_matches(|c: char| matches!(c, ' ' | '│' | '├' | '└' | '─' | '\t'));
        let is_default = cleaned.starts_with('*');
        let after_star = cleaned.trim_start_matches('*').trim();
        if let Some((id_str, rest)) = after_star.split_once('.') {
            if let Ok(id) = id_str.trim().parse::<u32>() {
                let (name, volume) = if let Some((n, v)) = rest.split_once("[vol:") {
                    (n.trim().to_string(), Some(v.trim_end_matches(']').trim().to_string()))
                } else {
                    (rest.trim().to_string(), None)
                };
                if !name.is_empty() {
                    let dev = AudioDevice {
                        id,
                        name,
                        is_default,
                        kind: section.to_string(),
                        volume,
                    };
                    if section == "sink" {
                        sinks.push(dev);
                    } else {
                        sources.push(dev);
                    }
                }
            }
        }
    }
    (sinks, sources)
}

pub fn audio_environment(state: &AudioState) -> AudioEnvironment {
    let pw_ok = Command::new("pw-cli")
        .args(["info", "0"])
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status()
        .map(|s| s.success())
        .unwrap_or(false);

    let wp_out = Command::new("wpctl").arg("status").output().ok();
    let wp_ok = wp_out.as_ref().map(|o| o.status.success()).unwrap_or(false);
    let (sinks, sources) = wp_out
        .and_then(|o| String::from_utf8(o.stdout).ok())
        .map(|s| parse_wpctl_status(&s))
        .unwrap_or_default();

    let default_sink = sinks.iter().find(|d| d.is_default).cloned();
    let default_source = sources.iter().find(|d| d.is_default).cloned();

    AudioEnvironment {
        pipewire_active: pw_ok,
        wireplumber_active: wp_ok,
        sinks,
        sources,
        default_sink,
        default_source,
        recording: state.recording.load(Ordering::SeqCst),
        playing: state.playing.load(Ordering::SeqCst),
        stt_provider_status: "speech_provider_not_configured",
        tts_provider_status: "speech_provider_not_configured",
    }
}

pub fn validate_device_id(id: &str) -> Result<(), String> {
    if id.is_empty() || id.len() > 64 || !id.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-')) {
        return Err("invalid PipeWire target id".into());
    }
    Ok(())
}

pub fn start_capture(state: &AudioState, consent: bool, device_id: Option<&str>, max_duration_secs: u64) -> Result<String, String> {
    if !consent {
        return Err("permission_denied: explicit user consent required for microphone capture".into());
    }
    if state.recording.load(Ordering::SeqCst) {
        return Err("already_recording".into());
    }
    let _bounded_secs = max_duration_secs.clamp(1, 60);
    let ts = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_millis();
    let path = audio_dir().join(format!("ptt-{ts}.wav"));

    let mut cmd = Command::new("pw-record");
    if let Some(dev) = device_id.filter(|s| !s.is_empty()) {
        validate_device_id(dev)?;
        cmd.args(["--target", dev]);
    }
    cmd.args(["--rate", "16000", "--channels", "1", "--format", "s16"])
        .arg(&path)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null());

    let child = cmd.spawn().map_err(|e| format!("pw-record spawn failed: {e}"))?;
    *state.record_child.lock().unwrap() = Some(child);
    *state.record_path.lock().unwrap() = Some(path.clone());
    *state.record_started.lock().unwrap() = Some(Instant::now());
    state.recording.store(true, Ordering::SeqCst);
    Ok(path.to_string_lossy().to_string())
}

pub fn stop_capture(state: &AudioState, discard: bool) -> Result<CaptureResult, String> {
    let was_recording = state.recording.swap(false, Ordering::SeqCst);
    if !was_recording {
        return Err("not_recording".into());
    }
    if let Some(mut child) = state.record_child.lock().unwrap().take() {
        // Send SIGTERM/kill and wait so WAV header flushes or process exits cleanly.
        #[cfg(unix)]
        {
            let _ = Command::new("kill").args(["-INT", &child.id().to_string()]).status();
        }
        std::thread::sleep(Duration::from_millis(80));
        let _ = child.kill();
        let _ = child.wait();
    }
    let started = state.record_started.lock().unwrap().take();
    let duration_ms = started.map(|t| t.elapsed().as_millis() as u64).unwrap_or(0);
    let path = state.record_path.lock().unwrap().take();

    let Some(p) = path else {
        return Err("capture path missing".into());
    };
    if discard {
        let _ = fs::remove_file(&p);
        return Ok(CaptureResult {
            ok: true,
            path: String::new(),
            bytes: 0,
            duration_ms,
            empty: true,
            stt_status: "speech_provider_not_configured",
        });
    }
    let bytes = fs::metadata(&p).map(|m| m.len()).unwrap_or(0);
    let empty = bytes <= 44; // WAV header only or empty
    Ok(CaptureResult {
        ok: true,
        path: p.to_string_lossy().to_string(),
        bytes,
        duration_ms,
        empty,
        stt_status: "speech_provider_not_configured",
    })
}

pub fn cleanup_capture_file(path: &str) -> Result<(), String> {
    let p = Path::new(path);
    let dir = audio_dir();
    if !p.starts_with(&dir) {
        return Err("refusing to remove file outside aegis-audio temp dir".into());
    }
    if p.exists() {
        fs::remove_file(p).map_err(|e| format!("cleanup failed: {e}"))?;
    }
    Ok(())
}

pub fn start_playback(state: &AudioState, path: &str, device_id: Option<&str>) -> Result<(), String> {
    stop_playback(state);
    let p = Path::new(path);
    if !p.starts_with(audio_dir()) || !p.exists() {
        return Err("playback path must be an existing file inside aegis-audio temp dir".into());
    }
    let mut cmd = Command::new("pw-play");
    if let Some(dev) = device_id.filter(|s| !s.is_empty()) {
        validate_device_id(dev)?;
        cmd.args(["--target", dev]);
    }
    cmd.arg(p).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
    let child = cmd.spawn().map_err(|e| format!("pw-play spawn failed: {e}"))?;
    *state.play_child.lock().unwrap() = Some(child);
    state.playing.store(true, Ordering::SeqCst);
    Ok(())
}

pub fn stop_playback(state: &AudioState) {
    state.playing.store(false, Ordering::SeqCst);
    if let Some(mut child) = state.play_child.lock().unwrap().take() {
        let _ = child.kill();
        let _ = child.wait();
    }
}

/// Measure real normalized RMS amplitude (0.0..=1.0) from the tail of an active 16-bit PCM WAV file.
pub fn measure_wav_tail_rms(path: &Path) -> f32 {
    let Ok(bytes) = fs::read(path) else { return 0.0 };
    if bytes.len() <= 46 {
        return 0.0;
    }
    let pcm = &bytes[44..];
    let tail_start = pcm.len().saturating_sub(1024);
    let tail = &pcm[tail_start..];
    let mut sum_sq = 0.0f64;
    let mut count = 0usize;
    for chunk in tail.chunks_exact(2) {
        let sample = i16::from_le_bytes([chunk[0], chunk[1]]) as f64 / 32768.0;
        sum_sq += sample * sample;
        count += 1;
    }
    if count == 0 {
        return 0.0;
    }
    (sum_sq / count as f64).sqrt().clamp(0.0, 1.0) as f32
}

#[cfg(test)]
mod tests {
    use super::*;

    const SAMPLE_WPCTL: &str = "\
Audio
 ├─ Devices:
 │      49. Built-in Audio                      [alsa]
 │  
 ├─ Sinks:
 │  *   58. Built-in Audio Analog Stereo        [vol: 0.67]
 │  
 ├─ Sources:
 │  *   59. Built-in Audio Analog Stereo        [vol: 0.10]
 │      60. USB Mic                             [vol: 0.80]
 │  
 └─ Streams:
";

    #[test]
    fn parses_wpctl_sinks_and_sources() {
        let (sinks, sources) = parse_wpctl_status(SAMPLE_WPCTL);
        assert_eq!(sinks.len(), 1);
        assert_eq!(sinks[0].id, 58);
        assert!(sinks[0].is_default);
        assert_eq!(sinks[0].volume.as_deref(), Some("0.67"));
        assert_eq!(sources.len(), 2);
        assert_eq!(sources[0].id, 59);
        assert!(sources[0].is_default);
        assert_eq!(sources[1].id, 60);
        assert!(!sources[1].is_default);
    }

    #[test]
    fn capture_requires_consent() {
        let st = AudioState::default();
        let err = start_capture(&st, false, None, 10).unwrap_err();
        assert!(err.contains("permission_denied"));
    }

    #[test]
    fn stop_when_not_recording_errors_honestly() {
        let st = AudioState::default();
        assert_eq!(stop_capture(&st, false).unwrap_err(), "not_recording");
    }

    #[test]
    fn validates_device_id_against_injection() {
        assert!(validate_device_id("59").is_ok());
        assert!(validate_device_id("alsa_input.pci-0000").is_ok());
        assert!(validate_device_id("59; rm -rf /").is_err());
    }

    #[test]
    fn cleanup_blocks_outside_temp_dir() {
        assert!(cleanup_capture_file("/etc/passwd").is_err());
    }

    #[test]
    fn rms_returns_zero_for_missing_or_header_only_wav() {
        assert_eq!(measure_wav_tail_rms(Path::new("/nonexistent/aegis.wav")), 0.0);
    }
}
