# AEGIS OMNISWARM Architecture
One AEGIS; one central policy authority; one orchestrator; many specialist **operational** agents; **separate synthetic simulation** agents; complete Jarvis UI; native Ryoku + overlay; PentAGI isolated; provider router (Gemini/local/...). No second brain. No fake agents/progress. Honest blockers.
- `orchestrator.py` MasterOrchestrator + typed task graph + bounded delegation + independent review + budgets + scheduling (low-resource=1 worker) + restart-safe + audit. AEGIS Policy authoritative; agents propose; per-agent allowlisted caps; forbidden caps stripped. 
- `agent_defs.py` 104 registry-driven operational agents. 
- `simulation.py` separate synthetic boundary; MiroFish/OASIS adapters; **not** merged; no operational tools for simulated agents. 
- migration 003.
