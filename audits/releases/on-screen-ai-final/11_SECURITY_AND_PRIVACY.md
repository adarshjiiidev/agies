# 11 — Security and Privacy

- **Protected Services:** `127.0.0.1:8765` (`aegis.service`) and `127.0.0.1:8770` (`aegis-2.4.0-rc1.service`) completely untouched.
- **Control Channel:** `$XDG_RUNTIME_DIR/aegis-companion.sock` (`0600` in `0700` runtime dir), allowlisted commands only, no shell execution, no TCP listener.
- **Screen Privacy:** Explicit `consent: true` required; `0700`/`0600` temp storage; immediate PNG unlink after OCR; `redact_secrets` strips API keys/tokens/JWTs/PEMs; `untrusted_screen_content: true` prevents screen text from overriding governance; `os.click`/`os.type`/`os.shell` remain `blocked`.
