# 03 — Architecture (7-Layer System)

1. **Native Desktop Experience:** Tauri v2 (`main.rs`), Quickshell (`AegisOverlay.qml`, `HighlightLayer.qml`), React popup (`App.tsx` `?surface=compact`).
2. **Conversational Agent Runtime:** `sidecar/conversation.mjs` (`ConversationEngine`) + `aegis-sidecar.mjs` (JSONL stdio).
3. **Personal Memory & Second Brain:** `sidecar/second_brain.mjs` -> FastAPI `/api/v1/memory` (`memory_r.py`).
4. **Screen & OS Perception:** `portal.rs` (`portal_screenshot.py`), `screen_intel.rs`, `hyprland.rs`, `audio.rs`.
5. **Governed Capabilities & Tools:** `native.rs`, `mcp-supervisor.mjs`, `jarvis_governance.py`.
6. **AEGIS Governance Authority:** FastAPI `apps/api/aegis_api/` on `127.0.0.1:8770`.
7. **Provider Adapters:** `cloud_ai_gateway.py`, `screen_vision.mjs`, `speech.mjs`.
