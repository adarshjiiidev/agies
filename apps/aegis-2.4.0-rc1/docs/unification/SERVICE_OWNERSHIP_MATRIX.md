# AEGIS Unified Platform — Service Ownership Matrix

| Capability / Responsibility | Canonical Owner | Secondary / Integrated Subsystems | Integration Contract | Duplicate Prevention Rule |
| :--- | :--- | :--- | :--- | :--- |
| **Executive Planning & Missions** | **AEGIS L6** | Jarvis Ask Bar, Rashin (optional metadata) | `POST /api/aegis/missions` | Jarvis and Rashin submit intents to AEGIS L6; neither runs an independent task scheduler. |
| **Permissions, Approvals & Leases** | **AEGIS L5** | Jarvis `Allow file edits`, PentAGI Engagement Start, Ryoku Desktop Actions | `POST /api/aegis/approvals/:id/decide` | UI switches or keyboard shortcuts never self-authorize; backend validates single-use L5 lease IDs. |
| **Tamper-Evident Audit Trail** | **AEGIS L5 Audit** | All subsystems emit structured events | `GET /api/aegis/audit`, `POST /api/aegis/audit/verify` | Single SHA-256 hash chain (`prevHash -> hash`) across all capabilities. |
| **Model Routing & Privacy Policy** | **AEGIS L3 Kernel** | Jarvis Model/Hybrid/Fallbacks UI, Prowl Gateway Adapter | `POST /api/aegis/models/*` | P0 data stays strictly local. Cloud or Prowl routing requires L3 policy check + P1 consent. |
| **Memory, Facts & Commitments** | **AEGIS L4 Memory** | Jarvis Memory tab, PentAGI exported findings | `GET/POST/DELETE /api/aegis/memory/*` | Single canonical memory store with provenance, confidence, and conflict resolution. |
| **Second Brain & Project Graph** | **AEGIS L4 Vault** | Jarvis Second Brain tab, Temp-Second-Brain Graph, Prowl Code Index | `POST /api/aegis/secondbrain`, `GET /api/aegis/projects` | `_raw` is enforced read-only (`rawReadOnly: true`). |
| **Multi-Agent Orchestration** | **AEGIS AgentMoe** | Jarvis Subagents (`Scout`, `Builder`, `Writer`), PentAGI Specialist Agents | `POST /api/aegis/agentmoe/delegate` | All 14 specialist roles + Jarvis subagents registered in one unified AgentMoe catalog. |
| **Primary User Interface** | **Jarvis Frontend** | Temp-Second-Brain Executive Panels, PentAGI Security Lab UI | `/api/aegis/*` + `/public/showcase/*` | One unified application shell on port 3000. |
| **Voice, Look & Multimodal UX** | **Jarvis Runtime** | VoiceStudio Local TTS, Parakeet Wake Word, Gemini Live | `POST /api/aegis/voice/*` | Microphone & camera default to OFF; explicit consent required; voice never used for auth. |
| **Authorized Security Testing** | **PentAGI Lab** | AEGIS L5 Scope & Approval Gate | `POST /api/aegis/pentagi/engagements` | Lazy on-demand startup, `DOCKER_INSIDE=false`, explicit CIDR/domain allowlist required. |
| **Desktop Shell & Compositor** | **Ryoku / Hyprland** | AEGIS Quickshell Plugin (`aegis`), AEGIS Hyprland IPC Adapter | `GET/POST /api/aegis/ryoku/*` | Ryoku owns compositor and bar layout; AEGIS plugin only displays state and invokes allowlisted endpoints. |
