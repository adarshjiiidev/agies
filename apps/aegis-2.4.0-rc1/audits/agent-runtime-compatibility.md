# Multi-Agent & Simulation Runtime Compatibility Audit

## 1. Registered Agent Definitions vs. Active Concurrent Workers
- **Registered Typed Agent Definitions**: `120` specialists across `10` departments.
- **Active Worker Pool Concurrency**:
  - `LOW_RESOURCE`: `2` concurrent workers (ideal for thin laptops / battery mode).
  - `BALANCED` (Default): `4` concurrent workers.
  - `HIGH_RESOURCE`: `8` concurrent workers (workstations / hybrid cloud offload).
  - `MANUAL`: Operator-defined `1–12` concurrent workers.

## 2. Model Routing & Privacy Compatibility
- **P0 Local-Only Default**: Uses `ollama:qwen3-coder-32b`, `ollama:deepseek-r1-32b`, `ollama:llama-3.3-70b-vision`, `ollama:llama-3.2-11b`, and `prowl:prowl-research-index`.
- **Opt-In P1 Cloud Hybrid**: Uses server-side Google Gemini Interactions API (`gemini-4-hydrogen` and `gemini-3.1-flash-lite`) via `process.env.GEMINI_API_KEY` for `Quality Judge`, `Fact Checking Agent`, and `Final Synthesis Agent` when P1 egress is permitted.
