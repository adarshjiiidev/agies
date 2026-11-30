# MiroFish Source & Architecture Audit (`666ghj/MiroFish@7657031`)

## 1. Upstream Repository Provenance
- **Repository**: `https://github.com/666ghj/MiroFish`
- **Audited Commit SHA**: `7657031`
- **Upstream License**: `AGPL-3.0`
- **Upstream Stack**:
  - Frontend: Vue 3 + Vite (`Step1GraphBuild.vue` through `Step5Interaction.vue`)
  - Backend: Python Flask (`backend/app/api/{graph.py,simulation.py,report.py}`, `backend/app/services/{graph_builder.py,ontology_generator.py,oasis_profile_generator.py,simulation_config_generator.py,simulation_runner.py,report_agent.py}`)
  - Underlying Social Simulation Engine: `camel-oasis==0.2.5` / `0.2.6`

## 2. 5-Stage MiroFish Pipeline Analysis
1. **Stage 1 — Graph Building (`graph_builder.py`, `ontology_generator.py`)**:
   - Ingests seed material documents, computes content hashes, and extracts normalized stakeholder/system entities and weighted relationship edges.
2. **Stage 2 — Environment & Persona Setup (`oasis_profile_generator.py`, `simulation_config_generator.py`)**:
   - Generates synthetic stakeholder personas with archetype, goals, beliefs, behavioral tendencies, and initial temporal memory.
3. **Stage 3 — Parallel Social Simulation (`simulation_runner.py`, `run_twitter_simulation.py`, `run_reddit_simulation.py`)**:
   - Executes round-based social interactions across simulated Twitter/X and Reddit channels via OASIS actions and updates temporal persona memory.
4. **Stage 4 — Report Generation (`report_agent.py`)**:
   - Synthesizes emergent interaction patterns, competing outcomes, supporting/contradictory evidence, and sensitivity disclosures.
5. **Stage 5 — Deep Interaction (`report.py` / interview routes)**:
   - Supports post-simulation Q&A with any synthetic persona, the `ReportAgent`, or counterfactual branches.

## 3. Clean-Room AEGIS Integration Decision
Because MiroFish is licensed under **AGPL-3.0**, AEGIS integrates the 5-stage MiroFish workflow via a clean-room typed adapter boundary (`src/core/omniswarmEngine.ts` + `/api/aegis/mirofish/*`) with isolated `SIMULATION_MEMORY` storage and explicit `SCENARIO_REHEARSAL` epistemic labeling.
