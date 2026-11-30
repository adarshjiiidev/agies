# REMAINING_GAPS — AEGIS 2.4.1

AEGIS 2.4.1 is **PREPARED**, not declared released. RC1 (`aegis-2.4.0-rc1.service`, 127.0.0.1:8770) remains operational + is the rollback baseline. **Not all final success criteria are met; honest gaps below. No planned feature claimed as accomplished.**

## NOT met / remaining (honest)
- **Local inference NOT runtime-tested.** No Ollama / llama.cpp server / compatible local OpenAI-style endpoint, **no local model**, no GPU verified. `GET /api/aegis/inference/local/status` → `not_configured`, `model_available=false`, `auto_download=false`, `local_only=true`, GPU `not_tested`, never claim GPU when CPU-only. **Exact user action documented.** Adapter + hardware reporting implemented + tested; **real inference requires user to install a project-isolated runtime + small model on loopback.**
- **MiroFish/OASIS real runtime NOT running.** No `sources/mirofish-reference` / `sources/oasis-reference`, no sidecar, no containers. Adapters preserved + honest status; **no real MiroFish/OASIS runtime claimed**; no `sources` un-ignore; **no auto privileged tool use from simulation output.** Safe adapter + deterministic honesty tests in incoming; real runtime = blocked.
- **Physical Wayland click-through NOT verified.** QML lint + Quickshell load + repo overlay preserved + **exact manual test procedure**; status `MANUAL_VERIFICATION_REQUIRED`. We did NOT simulate or claim success. 
- **Tauri:** `cargo check` + `cargo build` + **`tauri build` produced `.AppImage` + `.deb`**. But **native launch/acceptance NOT run** (not claiming installed app). **Existing desktop launcher NOT replaced.** Secure-IPC reviewed; restrictive CSP; no arbitrary shell to webview; no token exposure. (Note: Tauri + FastAPI share `apps/aegis-2.4.0-rc1/dist`; Tauri standalone base `/` vs FastAPI `/aegis-rc1/` packaging nuance documented; not runtime-tested.)
- **Real external provider calls NOT tested.** No key provided (none printed/reused). Provider routing + secure server-side secret + explicit external consent + local-only preference intact. `active_model_provider=not_configured`. 
- **Physical robotics NOT tested.** `SIMULATED_ONLY_NOT_PHYSICAL`; no physical actuators; no separate hardware safety/authorization boundary; existing 20-stage + PID + kinematics + nine templates preserved + tested (simulated). No ROS 2 physical runtime verified. 
- **API `api_latency_ms`** not server-fabricated; measured client-side. **frontend_availability** `not_tested` in backend diagnostics (browser render separately verified); **overlay/native** `manual_verification_required`/`not_tested`. 
- **8765 untouched.** No wildcard. No new external listeners. 

## Partial / additive implemented
- **Phase 2:** existing `/api/v1` already provides agents/tasks/missions/memory/projects/learning/providers/simulations/pentagi/approvals/audit/capabilities/SafeFS with auth+policy+approval+audit. Incoming-only mutations remain **denied**; full per-incoming-panel mutation wiring + capability checks for *new* `/api/aegis` aliases = remaining. Safe read-only adapter + deny-unsafe + auth + no bypass preserved. 
- **Phase 12:** real diagnostics + redacted export + local-inference status added + tested. 

## Not claimed
No fabricated green; no real runtime where simulated/unconnected; no physical verification; no automated trading; no `.aegis` reset; no secrets; no second authority; no 8765 touch.
