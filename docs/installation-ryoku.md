# Installation — Ryoku Linux
1. `python3 -m venv .venv && .venv/bin/pip install -e packages/contracts -e apps/api` (locked deps; no dev services in runtime). 
2. `aegis start` (loopback 127.0.0.1:8765) or systemd user unit `packaging/systemd/aegis.service` (**not auto-enabled**). 
3. UI at `http://127.0.0.1:8765/` (Jarvis) + `/aegis.html`. Admin token at `.aegis/secrets/admin.token` (0600; local; never in browser). 
4. Native: install `packaging/desktop/aegis.desktop` + `packaging/icons/aegis.svg` via your package manager (no protected file writes); `ryoku plugin add integrations/ryoku/plugin --bar --yes`. 
5. Detect compositor/service manager; nothing else required. No cloud model needed. PentAGI + Docker optional.
