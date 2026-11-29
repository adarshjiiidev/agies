# Phase 01 Baseline
- Working dir `/home/adarshjii/Projects/agies`; branch `master` + `aegis-protected-baseline`; protected `sources/` untouched.
- Baseline tests before this phase: **36 passed** (`PYTHONPATH=apps/api .venv/bin/pytest apps/api/tests -q`).
- Ports: pre-existing `aegis` pid 1100 on **127.0.0.1:8765 (untouched)**; our AEGIS on **127.0.0.1:8770**.
- Known blockers (honest): no Docker daemon; no model provider; no browser; no Ryoku system mutation; PentAGI not running.
- We are **continuing**, not restarting. New implementation branch work; nothing deleted.
