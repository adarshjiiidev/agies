# 02 — Popup Design (`?surface=compact`)

- **Source:** `apps/aegis-2.4.0-rc1/src/App.tsx` (`nativeSurface === 'compact'`) + `main.rs` (`460x420`, `always_on_top(true)`, floating & pinned via Hyprland `float-aegis-companion` rule).
- **Layout:**
  - **Header:** Jarvis LED + wordmark, live state badge (`IDLE`, `LISTENING`, `TRANSCRIBING`, `CAPTURING_SCREEN`, `OCR_PROCESSING`, `THINKING`, `SPEAKING`, `INTERRUPTED`, `ERROR`, `PROVIDER_UNAVAILABLE`), `SCREEN` indicator, `Settings`, `Expand`, `Hide`.
  - **Central Orb:** `JarvisDitherAvatar` animated only on active states, plus real PipeWire RMS amplitude bar (`audio-level` event, `0.0` when idle).
  - **Conversation Stream:** Scrollable `YOU` / `JARVIS` message bubbles with grounded evidence lines.
  - **Unified Input Bar:** Text input (`Enter` to send), `Send`, press-and-hold `Mic`, `Screen` capture, `Stop` interrupt, plus inline Voice/AI Settings drawer.
