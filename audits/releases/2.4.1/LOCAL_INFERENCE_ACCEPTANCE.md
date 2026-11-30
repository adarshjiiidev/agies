# LOCAL_INFERENCE_ACCEPTANCE — AEGIS 2.4.1

## Hardware measured (real; not fabricated)
CPU 8. RAM ~7.6GB. Disk ~511GB/~457GB free. GPU **not tested / no VRAM claim**. CPU instruction set not exhaustively enumerated (not claimed). 
## Runtime + model scan (executed)
Ollama NOT installed; llama.cpp NOT installed; compatible local endpoint NONE; **no existing local model files; no GGUF.** 
## Result
**status `not_configured`.** Adapter + hardware reporting implemented + tested. **NOT claiming real local inference. NOT claiming GPU acceleration. NOT auto-downloading.** No large runtime installed. 
## Hardware-appropriate recommendation + optional commands (NOT executed; no sudo; no system changes)
- Recommendation: project-isolated **llama.cpp `llama-server`** OR **Ollama**, **CPU** small model (e.g. ~1-3B Q4_K_M, well under ~4GB RAM), **or** a compatible local OpenAI-style endpoint; **no GPU claim.** Respect ~4.5GB available; leave headroom. 
- storage/RAM requirements explicit; **no auto-download.** 
Copyable (user runs; NOT executed):
```
# isolated, no sudo, no global; then place a small model you trust at ./models/<small>.gguf
# llama.cpp:  llama-server -m ./models/<small>.gguf --host 127.0.0.1 --port 8780
# Ollama:     ollama serve ; ollama pull <small-model>            # separate explicit model download; user-initiated
# verify:     GET http://127.0.0.1:8770/api/aegis/inference/local/status   (after pointing provider at 127.0.0.1, no external key)
```
- **Separate optional model-download command** = user-initiated `ollama pull` / manual GGUF fetch; **not auto.** 
- **Verification:** `GET /api/aegis/inference/local/status` + a small inference request + timeout + cancellation + memory report. 
- **Rollback/removal:** stop sidecar; remove isolated venv; delete ONLY user-downloaded model file; no `.aegis`/system changes. 
- local-only routing; **no external key; no unexpected external network.** 
