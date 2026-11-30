# AEGIS Unified Platform — API Contract Catalog

All endpoints are served from the central AEGIS API server (`server.ts` on loopback `127.0.0.1:3000/api/aegis/*`) with structured correlation IDs, input validation, policy enforcement, and SHA-256 audit logging.

| Logical Contract Name | HTTP Method & Path | Request Schema | Response Schema | Governance & Policy Layer |
| :--- | :--- | :--- | :--- | :--- |
| `aegis.system.state` | `GET /api/aegis/state` | None | Full `AegisUnifiedState` snapshot | L1–L6 Unified Read |
| `aegis.system.health` | `GET /api/aegis/health` | None | `{ status, layers, subsystems, auditIntegrity }` | L1 Health Probes |
| `aegis.system.doctor` | `GET /api/aegis/doctor` | None | `{ overallStatus, checks[], resourceBudgets }` | L1 Diagnostics |
| `aegis.chat.send` | `POST /api/aegis/chat` | `{ prompt, privacyTier?, slot?, consentEgress? }` | `{ reply, route, auditEvent, memoryCandidate? }` | L3 Privacy Router + L4 Context |
| `aegis.mission.create` | `POST /api/aegis/missions` | `{ title, goal, privacyTier, targetRepo? }` | `{ mission, plan, pendingApprovals[], auditEvent }` | L6 Four-C Planner + L5 Risk Gate |
| `aegis.capability.invoke` | `POST /api/aegis/capabilities/invoke` | `{ capabilityId, params, principal, approvalId? }` | `{ status, output?, approvalRequired?, auditEvent }` | L5 Deny-by-Default Pipeline |
| `aegis.approval.decide` | `POST /api/aegis/approvals/:id/decide` | `{ decision: 'APPROVED' \| 'DENIED', reason }` | `{ approval, executionResult?, auditEvent }` | L5 Single-Use Lease Authority |
| `aegis.agent.delegate` | `POST /api/aegis/agentmoe/delegate` | `{ agentId, taskTitle, missionId?, budgetTokens? }` | `{ agent, workerTask, auditEvent }` | L6 AgentMoe Coordinator |
| `aegis.memory.ingest` | `POST /api/aegis/memory` | `{ tier, content, source, privacyTier, confidence }` | `{ record, conflict?, auditEvent }` | L4 Provenance & Conflict Engine |
| `aegis.memory.review` | `POST /api/aegis/memory/:id/review` | `{ action: 'APPROVE' \| 'REJECT' \| 'RESOLVE', resolutionText? }` | `{ record, auditEvent }` | L4 Trust Promotion Gate |
| `aegis.memory.delete` | `DELETE /api/aegis/memory/:id` | None | `{ deletedId, auditEvent }` | L4 Audited Deletion |
| `aegis.model.route` | `POST /api/aegis/models/config` | `{ model?, effortSlot?, effortLevel?, hybridOn?, fallbacksOn?, subagentsOn?, lite? }` | `{ jarvisState, modelRouterState, auditEvent }` | L3 Model Router |
| `aegis.provider.key` | `POST /api/aegis/providers/key` | `{ provider, kind?, key }` | `{ provider, keySaved: true, auditEvent }` | L2 Protected Secret Vault |
| `aegis.provider.local` | `POST /api/aegis/providers/local-server` | `{ label, baseUrl, key?, images }` | `{ server, auditEvent }` | L3 Local Server Discovery |
| `aegis.jarvis.action` | `POST /api/aegis/jarvis/action` | `{ id: string, payload?: unknown }` | `{ jarvisState, note?, auditEvent }` | Jarvis Control Panel IPC Bridge |
| `aegis.secondbrain.sync` | `POST /api/aegis/secondbrain` | `{ op: 'check' \| 'save' \| 'create' \| 'clear', form }` | `{ status, found, secondBrain, auditEvent }` | L4 PARA Vault (`_raw` immutable) |
| `aegis.security.engagement.create` | `POST /api/aegis/pentagi/engagements` | `{ name, targetAllowlist[], excludedTargets[], authorizationBasis, dockerInside?, maxDurationMinutes }` | `{ engagement, isolationCheck, l5Approval, auditEvent }` | L5 Security Gate + `DOCKER_INSIDE=false` |
| `aegis.security.engagement.control` | `POST /api/aegis/pentagi/engagements/:id/control` | `{ action: 'START' \| 'PAUSE' \| 'STOP' \| 'EXPORT_TO_MEMORY', approvalId? }` | `{ engagement, importedMemories?, auditEvent }` | PentAGI Isolated Subsystem Adapter |
| `aegis.desktop.action` | `POST /api/aegis/ryoku/action` | `{ action, targetWindowId?, workspaceId?, rashinMode?, approvalId? }` | `{ ryokuState, approvalRequired?, auditEvent }` | Ryoku / Hyprland IPC + L5 Gate |
| `aegis.audit.verify` | `POST /api/aegis/audit/verify` | None | `{ valid, totalEvents, headHash, verifiedAt }` | L5 Cryptographic Hash Chain |
| `aegis.backup.create` | `POST /api/aegis/backup` | `{ label? }` | `{ snapshot, auditEvent }` | L2 Verified Snapshot Engine |
| `aegis.backup.restore` | `POST /api/aegis/restore` | `{ snapshotId }` | `{ restoredSnapshot, auditIntegrity, state }` | L2 Atomic Rollback Engine |
