# 04 — Personal Profile

- **Storage:** Governed via FastAPI `POST /api/v1/memory` (`kind="preference"` / `"fact"`, `trust="trusted_user"`, `provenance={"source":"user_explicit","channel":"jarvis-popup"}`).
- **Popup UI:** `Memory` tab in `?surface=compact` (`What AEGIS currently knows about me`), plus natural-language `"Remember ..."` / `"What do you remember about me?"` in Chat.
- **Secret Protection:** `containsSecret()` in `second_brain.mjs` blocks `sk-`, `AIza`, `ghp_`, `xoxb-`, PEM keys, and `password=`/`token=`/`api_key=`/`secret=` from being stored in personal memory.
- **Status:** `PASS_AUTOMATED_TESTED` (`second_brain.test.mjs`).
