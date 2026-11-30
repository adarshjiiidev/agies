# AEGIS Unified Platform — Deployment, Resource Management & Recovery Runbook

## 1. Lazy Subsystem Activation & Hardware Resource Budgets

To run cleanly on Ryoku Linux laptops and workstations without exhausting RAM/VRAM at boot:

| Component | Boot State | Memory Budget | Activation Trigger |
| :--- | :--- | :--- | :--- |
| **AEGIS Core API & L5 Audit** | `RESIDENT` | `<= 128 MB` | System start (`127.0.0.1:3000`) |
| **Jarvis-First Unified UI** | `ON_DEMAND` | `<= 180 MB` | Desktop launch / `aegis open` |
| **AgentMoe Coordinator** | `RESIDENT_LIGHT` | `<= 64 MB` | Mission or subagent delegation |
| **Local LLM (Ollama / Prowl)** | `LAZY` | Dynamic VRAM/RAM | First L3 local inference request |
| **PentAGI Security Lab** | `OFF_UNTIL_REQUESTED` | `<= 512 MB` per worker | L5-approved engagement start; auto-cleaned on stop |
| **Voice / Microphone Capture** | `OFF` | `<= 96 MB` | Push-to-talk chord or explicit wake-word opt-in |
| **Camera / Screen Capture** | `HARD_OFF` | `0 MB` | Per-capture explicit consent + L5 approval |

---

## 2. Build, Test & Launch Commands

```bash
# 1. Install dependencies
npm install

# 2. Run deterministic unit & integration test suite (L1-L6, Jarvis, PentAGI, Ryoku)
npx --yes tsx --test src/core/aegisEngine.test.ts

# 3. Typecheck and build production bundle
npm run lint
npm run build

# 4. Start Unified AEGIS Full-Stack Server (Loopback-first on port 3000)
npm start

# 5. CLI Operations
./bin/aegis status
./bin/aegis doctor
./bin/aegis backup
```
