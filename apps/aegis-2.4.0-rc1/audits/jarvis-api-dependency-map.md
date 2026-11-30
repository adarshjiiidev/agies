# Jarvis API & IPC Dependency Map (`adarshjiiidev/jarvis.git` @ `7b55cf5`)

## 1. Original Jarvis Frontend → Backend Transport

In the source Jarvis repository, `showcase/panel/panel.js` communicates with the Tauri Rust shell and Node sidecar through two channels:
1. **Outbound Commands (`invoke`)**:
   - `window.__TAURI__.core.invoke('sidecar_send', { msg })`
   - `window.__TAURI__.core.invoke('panel_hide')`
   - `window.__TAURI__.core.invoke('pick_folder', { title, start })`
2. **Inbound Events (`window.__panel(event)`)**:
   - `{ kind: 'state', state: JarvisPanelState }` — Full reactive state synchronization.
   - `{ kind: 'note', text: string, bad?: boolean, copy?: boolean }` — Toast notification banner (`p#note`).
   - `{ kind: 'copied', which: 'problem' | 'note', ok: boolean }` — Clipboard confirmation feedback.
   - `{ kind: 'brain', op: 'check' | 'created', seq: number, status: Record<string, PathStatus>, found: Record<string, string> }` — Second Brain folder validation results.

---

## 2. Exhaustive `sidecar_send` Action Contract Map → Unified AEGIS API Endpoints

Every action emitted by the Jarvis UI has been mapped to a validated REST endpoint in the Unified AEGIS Backend (`/api/aegis/*`) AND bridged via `window.__TAURI__.core.invoke` for native showcase compatibility:

| Jarvis Message (`msg`) | Trigger Control in Jarvis UI | Unified AEGIS API Endpoint | Governance / Authority |
| :--- | :--- | :--- | :--- |
| `{ type: 'panel_action', id: 'clear_recent' }` | Home → Recent → `Clear` (armed) | `POST /api/aegis/jarvis/action` (`id: 'clear_recent'`) | AEGIS L2 Event Store |
| `{ type: 'panel_action', id: 'forget:<id>' }` | Memory → What I remember → `X` (armed) | `DELETE /api/aegis/memory/:id` & `POST /api/aegis/jarvis/action` | AEGIS L4 Memory (Audited Deletion) |
| `{ type: 'panel_action', id: 'forgetall:yes' }` | Memory → `Forget everything` (armed) | `POST /api/aegis/jarvis/action` (`id: 'forgetall:yes'`) | AEGIS L4 Memory + L5 Audit |
| `{ type: 'panel_action', id: 'done:<id>' }` / `'drop:<id>'` | Memory → Commitments → `Tick` / `X` | `POST /api/aegis/jarvis/action` | AEGIS L4 Commitments |
| `{ type: 'panel_action', id: 'intro' }` | Memory → `Get to know me` | `POST /api/aegis/jarvis/action` (`id: 'intro'`) | AEGIS L6 Interview Mission |
| `{ type: 'panel_action', id: 'skill:view:<slug>' }` | Abilities → Skills → `View` | `GET /api/aegis/skills/:slug` | AEGIS Capability & Skill Registry |
| `{ type: 'panel_action', id: 'skill:forget:<slug>' }` | Abilities → Skills → `Remove` (armed) | `DELETE /api/aegis/skills/:slug` | AEGIS Skill Registry |
| `{ type: 'panel_action', id: 'mcp:on:<name>' }` / `'mcp:off:<name>'` | Abilities → Connections → Switch | `POST /api/aegis/connectors/:name/toggle` | AEGIS L5 Connector Governance |
| `{ type: 'panel_action', id: 'mcp:login:<name>' }` | Abilities → Connections → `Sign in` | `POST /api/aegis/connectors/:name/auth` | AEGIS Auth Boundary |
| `{ type: 'panel_action', id: 'mcp:remove:<name>' }` | Abilities → Connections → `Remove` (armed) | `DELETE /api/aegis/connectors/:name` | AEGIS Connector Registry |
| `{ type: 'panel_action', id: 'job:run:<id>' }` / `'job:pause:<id>'` / `'job:resume:<id>'` / `'job:remove:<id>'` | Abilities → Routines → Scheduled Jobs | `POST /api/aegis/cadence/:id/action` | AEGIS L2 Scheduler |
| `{ type: 'panel_action', id: 'brief' }` / `'brief_todoist'` | Abilities → Routines → Morning brief | `POST /api/aegis/jarvis/action` | AEGIS Cadence |
| `{ type: 'panel_focus_list', list: string[] }` | Abilities → Routines → Distraction sites | `POST /api/aegis/jarvis/focus` | AEGIS Focus Policy |
| `{ type: 'panel_action', id: 'model:<provider>:<id>' }` | Model → Default → Model `<select>` | `POST /api/aegis/models/select` | AEGIS L3 Model Router |
| `{ type: 'panel_action', id: 'effort_<slot>:<level>' }` | Model → Effort Slider (`off`..`ultra`) | `POST /api/aegis/models/effort` | AEGIS L3 Model Router |
| `{ type: 'panel_action', id: 'lite' }` / `'hybrid'` / `'backups'` / `'subagents'` | Model → Toggles | `POST /api/aegis/models/config` | AEGIS L3 Model Router & AgentMoe |
| `{ type: 'panel_key', provider, kind, key }` | Model / Speaking → `Add key` → `Save` | `POST /api/aegis/providers/key` | AEGIS L2 Protected Secret Store (Server-only, masked) |
| `{ type: 'panel_local_add', label, baseUrl, key, images }` | Model → Another server → `Save` | `POST /api/aegis/providers/local-server` | AEGIS L3 Local Provider Registry |
| `{ type: 'panel_action', id: 'look:<id>' }` / `'size:<id>'` | Appearance → Look tile / Size radio | `POST /api/aegis/jarvis/appearance` | AEGIS User Preferences |
| `{ type: 'panel_action', id: 'voicemode_<mode>' }` / `'replies:<mode>'` / `'tts:<provider>'` | Speaking → Voice mode / Replies / TTS | `POST /api/aegis/voice/config` | AEGIS Voice Subsystem |
| `{ type: 'panel_action', id: 'autolisten' }` / `'listenevery'` / `'listensecs:<n>'` / `'mic:<id>'` / `'wakeword'` | Listening → Talking / Mic / Wake word | `POST /api/aegis/voice/listening` | AEGIS Voice Consent Gate |
| `{ type: 'panel_wake_name', name }` | Listening → Wake word name input | `POST /api/aegis/voice/wake-name` | AEGIS Voice Subsystem |
| `{ type: 'panel_action', id: 'actions' }` / `'skipallow'` | General → Allow file edits & commands | `POST /api/aegis/governance/policy` | AEGIS L5 Policy Engine |
| `{ type: 'secondbrain', op: 'check' \| 'save' \| 'create', form }` | Second brain → Locations & Save/Create | `POST /api/aegis/secondbrain` | AEGIS L4 Vault & Project Graph |
