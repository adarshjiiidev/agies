# 02 — AEGIS Chat, Sidecar, Governance & Compact UI Audit

## 1. Compact UI (`apps/aegis-2.4.0-rc1/src/App.tsx`, L1236–1637)
- Renders `?surface=compact` (`460x420` Tauri window) with 4-row grid:
  - **Header:** `JARVIS`, `popupState`, `SCREEN` badge, `Chat`, `Memory`, `Work`, `Settings`, `Expand`, `Hide`.
  - **Status Strip:** `JarvisDitherAvatar` + status text + RMS meter.
  - **Body:** `chat` (`popupMessages`), `memory` (`popupMemories` + `Save`/`Approve`/`Reject`/`Del`), `workspaces` (`popupProjects` + static flags), `settings` (provider config, audio/screen/chat clear).
  - **Bottom Bar:** text input, `Send`, `Mic`, `Screen`, `Stop`.
- Currently calls `sidecar_call('converse', ...)` synchronously without streaming runs, tool cards, approval cards, or persistent Hermes run recovery.

## 2. Sidecar (`apps/aegis-2.4.0-rc1/apps/desktop/sidecar/`)
- `aegis-sidecar.mjs` runs JSONL-over-stdio, authenticates to `127.0.0.1:8770` via `admin.token`, exposes `TOOLS` (`aegis.health`, `aegis.agents`, `aegis.projects`, `aegis.memory.context`, `aegis.tasks.create`, `aegis.diagnostics`), `McpSupervisor`, `SecondBrainAdapter`, and `ConversationEngine`.
- `ConversationEngine` (`conversation.mjs`) uses regex intents for memory/screen/project and calls `/api/v1/chat/message` or `callGeminiFreeModel` — not a real multi-step tool-executing agent runtime.

## 3. FastAPI Authority (`apps/api/aegis_api/` & `aegis_rc1_adapter.py`)
- `127.0.0.1:8770` runs `aegis_rc1_adapter:app` wrapping `aegis_api.main.app`.
- Owns `Auth`, `Policy` (single-use approvals), `SafeFS` (`workspace` read-only, `aegis-data` writable), `MemoryStore`, `SecretStore`, `ProviderRegistry`, `AuditLog`, and `jarvis_governance.py` (`classify_path`, `classify_command`, `classify_url`, `redact`).
