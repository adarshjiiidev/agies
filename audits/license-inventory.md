# License Inventory

Provenance for all adopted code; no copying where license/terms disallow.

| Component | Source | License | Notes |
|---|---|---|---|
| AEGIS core (new) | this repo | proprietary/internal (user-owned) | new clean-room; no upstream code vendored except noted |
| Jarvis UI (vendored complete) | adarshjiiidev/jarvis @ 7b55cf5 | **AGPL-3.0** | `apps/desktop/ui/LICENSE`+`.jarvis`; `THIRD_PARTY_NOTICES`; combined work must offer source + preserve notices; `apps/desktop/PROVENANCE.md` |
| Aegis foundation (referenced, not vendored) | adarshjiiidev/Aegis @ 0078650 | **Proprietary — Internal Development Only**; **no LICENSE file** | source untouched; concepts rebuilt clean; cannot redistribute upstream code without permission |
| PentAGI (wrapped, not vendored) | adarshjiiidev/pentagi @ cffed94 (== upstream) | **MIT** + **EULA.md** | preserved; run separately; lawful-pentest restriction; `licenses/`+`NOTICE`; not merged |
| PentAGI upstream | vxcontrol/pentagi @ cffed94 | MIT+EULA | reference only |
| Ryoku (reference, not vendored) | Ryoku-dev/ryoku @ 0bf11741 v1.1.0 | see `LICENSE`/`NOTICE` | reference; OS not rewritten; plugin scaffold from `ryoku plugin new` |
| Ryoku plugin scaffold | `ryoku plugin new` | MIT (scaffold) | rebranded AEGIS; `ryoku plugin validate` |
| temp-second-brain | adarshjiiidev/Temp-Agies-Second-Brain | see source | additional reference; concepts only |
| FastAPI/Pydantic/uvicorn/httpx/Starlette | pip | MIT/BSD | runtime deps |
| Fonts/assets inside Jarvis | vendored | per notices | preserved |
| PentAGI downloaded pentest tools (Kali etc.) | PentAGI workers | their own | NOT covered by PentAGI MIT; not enabled; user responsibility |

Dependency licenses: generated lockfile/venv; `pip-licenses` recommended at packaging. No secrets. No forbidden copying.
