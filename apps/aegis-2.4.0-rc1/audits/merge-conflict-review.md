# Phase 11 — Merge Conflict & Port Collision Review

1. **Port Conflict Prevention:** Pre-existing service on `127.0.0.1:8765` is untouched. Target B defaults to `127.0.0.1:8770` (`AEGIS_PORT=8770`).
2. **UI Modularity Preserved:** Instead of collapsing into a single monolithic file, the frontend is cleanly factored across `JarvisControlPanels.tsx`, `JarvisDitherAvatar.tsx`, `AegisFloatingOverlay.tsx`, `AegisOmniswarmPanels.tsx`, `AegisLearningAndSearch.tsx`, `AegisEngineeringWorkspaces.tsx`, and `AegisExecutivePanels.tsx`.
3. **Python Runtime Isolation:** MiroFish (`Python 3.11–3.12`) is isolated via `MIROFISH_SIDECAR_URL=http://127.0.0.1:8772` so it never conflicts with host system Python packages on Arch/Ryoku.
