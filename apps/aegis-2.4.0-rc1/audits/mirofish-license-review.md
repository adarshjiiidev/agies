# MiroFish (AGPL-3.0) & OASIS (Apache-2.0) License Boundary Review

## 1. License Classification Matrix
| Upstream Component | Repository & Commit | License | Copyleft Risk | AEGIS Integration Mode |
|---|---|---|---|---|
| **MiroFish** | `666ghj/MiroFish@7657031` | **AGPL-3.0** | High if source code is copied into MIT/Apache core | **Clean-Room Service Adapter Boundary** (Zero AGPL code copied into AEGIS Core; separate `SIMULATION_MEMORY` scope) |
| **CAMEL OASIS** | `camel-ai/oasis@2ebf95c` (`v0.2.6`) | **Apache-2.0** | Permissive (Patent grant + attribution) | **Typed Social Action & Event Adapter** (`CREATE_POST`, `CREATE_COMMENT`, `LIKE_POST`, `REPOST`, `FOLLOW`) |
| **AEGIS Core** | `adarshdev/Aegis@0078650` | **MIT / Clean-Room** | None | Canonical L1–L6 Governance Authority |

## 2. Enforced Licensing & Architectural Safeguards
1. **Zero AGPL Source Contamination**: No source files from `666ghj/MiroFish` are copied or linked into AEGIS Core.
2. **Explicit Provenance & License Disclosure**: Every `MiroFishSimulationProject` carries `oasisEngineVersion`, `miroFishSourceCommit`, and `licenseBoundaryNote` visible in the UI and API responses.
3. **Separate Data Scope**: All simulation artifacts reside in `SIMULATION_MEMORY` (`isolatedFromOperationalMemory: true`).
