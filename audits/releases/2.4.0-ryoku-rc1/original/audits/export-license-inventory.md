# Phase 05 — Dependency & Component License Inventory

> **Legal Disclaimer:** This document is an engineering license inventory, **not legal advice or a claim of legal clearance**. Source obligations for AGPL-3.0, Apache-2.0, and MIT components must be preserved in any distribution.

## 1. Upstream Repository & Architectural Component Licenses

| Component | Upstream Commit / Version | License | Integration Boundary |
|---|---|---|---|
| **AEGIS Core (L1–L6)** | `0078650` | `AGPL-3.0-only` | Authoritative central governance & state runtime |
| **Jarvis Companion UI & Dither Avatar** | `7b55cf5` | `AGPL-3.0-only` | Complete 11-page UI & 6 ordered-dither personas (AGPL notice preserved) |
| **MiroFish Social Simulation Engine** | `7657031` | `AGPL-3.0-only` | Isolated simulation service / contract boundary (Python 3.11–3.12 runtime kept separate) |
| **CAMEL-AI OASIS Runtime** | `2ebf95c (v0.2.6)` | `Apache-2.0` | Multi-platform social simulation adapter |
| **PentAGI Security Lab** | `cffed94` | `MIT + PentAGI EULA` | Governed adapter boundary (`DOCKER_INSIDE=false`, isolated worker required) |
| **Second Brain PARA Vault** | `9239961` | `MIT / User Content` | Local vault with immutable `_raw` read-only enforcement |
| **Ryoku Quickshell Plugin** | `0bf1174` | `MIT / GPL-3.0 (Quickshell)` | `integrations/ryoku/ryoku-plugins/aegis` installed via `ryoku plugin add` |

## 2. NPM Runtime Dependencies (`package.json`)

| Package | Version Spec | Typical SPDX License |
|---|---|---|
| `@google/genai` | `^2.4.0` | MIT / Apache-2.0 |
| `@tailwindcss/vite` | `^4.3.3` | MIT / Apache-2.0 |
| `@vitejs/plugin-react` | `^6.1.1` | MIT / Apache-2.0 |
| `lucide-react` | `^0.546.0` | MIT / Apache-2.0 |
| `react` | `^19.0.1` | MIT / Apache-2.0 |
| `react-dom` | `^19.0.1` | MIT / Apache-2.0 |
| `vite` | `^8.3.0` | MIT / Apache-2.0 |
| `express` | `^4.21.2` | MIT / Apache-2.0 |
| `dotenv` | `^17.2.3` | MIT / Apache-2.0 |
| `motion` | `^12.23.24` | MIT / Apache-2.0 |

## 3. NPM Development Dependencies (`package.json`)

| Package | Version Spec | Typical SPDX License |
|---|---|---|
| `@types/node` | `^22.14.0` | MIT / Apache-2.0 |
| `@types/react` | `^19.3.0` | MIT / Apache-2.0 |
| `@types/react-dom` | `^19.3.0` | MIT / Apache-2.0 |
| `autoprefixer` | `^10.4.21` | MIT / Apache-2.0 |
| `esbuild` | `^0.25.0` | MIT / Apache-2.0 |
| `tailwindcss` | `^4.3.3` | MIT / Apache-2.0 |
| `tsx` | `^4.21.0` | MIT / Apache-2.0 |
| `typescript` | `^7.0.2` | MIT / Apache-2.0 |
| `@types/express` | `^4.17.21` | MIT / Apache-2.0 |

## 4. GGUF Catalogue Model Licenses (Metadata Only — No Models Bundled in Export)
- `Qwen2.5-Coder-1.5B-Instruct-Q4_K_M.gguf`: `Apache-2.0` (0 bytes bundled; requires explicit L5 user download approval)
- `Llama-3.2-3B-Instruct-Q4_K_M.gguf`: `Llama 3.2 Community License` (0 bytes bundled; requires explicit L5 user download approval)
- `Qwen2.5-Coder-7B-Instruct-Q4_K_M.gguf`: `Apache-2.0` (0 bytes bundled; requires explicit L5 user download approval)
- `DeepSeek-R1-Distill-Qwen-14B-Q4_K_M.gguf`: `MIT` (0 bytes bundled; requires explicit L5 user download approval)
