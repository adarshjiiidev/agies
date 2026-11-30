# FILE_RECONCILIATION — AEGIS-2.4.0-ryoku-rc1 (all 197 incoming release files)

Incoming source: `/home/adarshjii/Projects/agies-import.GR5Ivk/inner.l9bJrY` (AEGIS-2.4.0-ryoku-rc1)
Manifest: `handoff/EXPORT_MANIFEST.json` — **re-verified independently before import**:
`totalFiles=197`, `missing=0`, `sha256_mismatch=0`, `size_mismatch=0`, `unmanifested=0`, `secretScanClean=true`.
(verification command: `python3 verify_manifest.py <incoming-root>`; result `VERDICT: OK`.)

Nothing was extracted over the repository root. No tracked file was overwritten. No secrets were added.

## Classification taxonomy
- **new file with no existing path collision** — incoming-only path.
- **existing tracked path requiring merge** — collides with a tracked repo path; reviewed; merged deliberately; original repo content preserved.
- **release evidence/documentation** — `handoff/*`, `audits/*`, `architecture/*`, `docs/*`, license/notice/provenance.
- **build/runtime configuration** — `.gitignore`, `Makefile`, `package.json`, `tsconfig`, `vite.config`, lockfiles, `.env.example(s)`, `scripts`, `bin`, systemd units, `index.html`, `metadata.json`.
- **native integration** — Tauri `apps/desktop/src-tauri`, Quickshell overlay, Ryoku plugin, `packaging`.
- **unsafe or redundant component requiring adaptation** — incoming second-authority Express server, unsafe installer, non-loopback binding, schema/port mismatches; adapted, not blindly used.

## Integration structure (chosen; originals preserved)
1. **Isolated application boundary.** The incoming standalone Vite+Express app is nested, byte-preserved, at
   `apps/aegis-2.4.0-rc1/` (clearly named; monorepo NOT converted). Its own `package.json`/`tsconfig`/`vite.config.ts`/`bun.lock` kept.
   *Caveat:* the release ships **`bun.lock`, but `bun` is not installed**. We use **`npm`** with `--legacy-peer-deps`
   (peer conflict: `vite@8` + `@vitejs/plugin-react@6` + `esbuild`). A reproducible `package-lock.json` was generated.
   **Incoming `bun.lock` preserved**; builds reproducible via `npm ci --legacy-peer-deps && npm run build`.
2. **Evidence.** Byte-exact original of all 197 incoming files (+ manifest) at `audits/releases/2.4.0-ryoku-rc1/original/`.
   Historical repo audits/docs are **not** overwritten; incoming versions live nested + in evidence.
3. **Single authority.** No second AEGIS backend added. Incoming **Express `server.ts` is NOT installed as a service**;
   authoritative API/identity/memory/permission/approval/audit = existing governed **FastAPI `apps/api/aegis_api`** (unmodified).
   We **add** `apps/api/aegis_rc1_adapter.py` (additive; does not modify `apps/api/aegis_api`): read-only authenticated
   `/api/aegis/*` adapter + serves built incoming app at `/aegis-rc1` + **denies unsafe routes by default** + no new auth bypass.
4. **Incoming Express fix (required defect).** `apps/aegis-2.4.0-rc1/server.ts`: `app.listen(PORT,'0.0.0.0',...)` →
   explicit `AEGIS_HOST`/`HOST` **default `127.0.0.1`**; port `AEGIS_PORT`/`PORT` **default `8770`**; **reject wildcard**
   (`0.0.0.0`/`::`/`::0`/`*`/empty) always + explicitly in production; **reject non-loopback** unless explicitly authorized;
   **refuse protected port 8765**; **deny unsafe routes by default** (`AEGIS_EXPRESS_ALLOW_UNSAFE` opt-in, not a production bypass);
   documented **not a second authority**. Runtime-tested on 127.0.0.1:8770 (`ss`) then stopped; **not an installed service**.
5. **Native.** Tauri scaffolding nested `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri`; added `build.rs`, `icons/icon.png`
   (copied from repo Jarvis; nothing fabricated), removed CSP `:3000`, `frontendDist=../../../dist`. `cargo check` + `cargo build` PASS.
   Existing **`apps/desktop/ui` (Jarvis) untouched**; `apps/desktop/PROVENANCE.md` preserved.
   **Repo-level `apps/desktop` + `apps/overlay` merged additively.**
6. **Overlay (semantic merge, not replace).** Repo `apps/overlay` **unchanged** (transparency, always-on-top, interactive vs
   click-through native Wayland region, `BeneathTestWindow.qml`, `clickthrough-manual-test.md`, hotkey conflict detection,
   no secrets, no raw IPC, loopback). Incoming overlay variants (`AegisOverlay.qml`, `aegis-overlay.qml`, `aegis-overlay-gtk.py`,
   `BeneathTestWindow.qml`, manual test, README) preserved nested + in evidence; incoming **port-3000** + incoming-only
   `/api/aegis` calls noted; **not claimed runtime click-through**. Repo overlay `qmllint` + `qs` load tested.
   **Incoming overlay NOT installed**; repo working overlay left intact.
7. **Ryoku.** Existing `integrations/ryoku/plugin` **unchanged** (`ryoku plugin validate` → 0/0). Incoming
   `integrations/ryoku/ryoku-plugins/aegis` preserved + **adapted** (Ryoku `hosts` schema; loopback **8770**; no **8765**; no privileged;
   removed incoming-only unsafe emergency-stop exposure reliance) → `ryoku plugin validate` → **0 blocking, 0 warnings**.
   **Not installed**; **no `--yes`/`--allow-findings`/auto permission acceptance**; existing plugins preserved; user Ryoku config not overwritten.
8. **Installer.** Incoming `scripts/target-b-install-ryoku.sh` + `scripts/target-b-preflight-and-reconcile.sh` inspected;
   **not trusted/used as-is**. Replaced with safe `scripts/aegis-target-b-install-ryoku.sh` + `scripts/aegis-target-b-rollback.sh`
   (monorepo root; correct isolated app; preserves FastAPI; never touches 8765; verifies 8770 ownership; loopback;
   timestamped backups before replacing; non-destructive uninstall/rollback; no sudo; no system packages; no secrets).
   Incoming `packaging/systemd/*.service` + `packaging/ryoku/aegis.desktop` + `bin/aegis` preserved as evidence; **not installed as-is**.
9. **Makefile / .gitignore merged.** Existing targets/exclusions **kept**; incoming targets added namespaced
   (`aegis-rc1-*`, `rc1-*`); incoming ignores added **without** dropping repo exclusions; `.env*` + `!.env.example` +
   `!.env.production.example`; **secrets never tracked**.
10. **Domain engines.** Incoming `src/core/aegisEngine.ts`, `omniswarmEngine.ts`, `engineeringOsEngine.ts` preserved + built + tested.
    **Omniswarm 120-agent** definitions + resource-aware scheduler; **not launching 120 workers**. **Robotics** 20-stage +
    PID + 2-link kinematics `SIMULATED_ONLY_NOT_PHYSICAL`; no physical actuators. **Software Forge** isolated + patch manifests +
    hashes + approval + rollback; no model writes repo without governed pathway. **AI Inference Lab** Hardware Doctor + catalogue;
    no auto-download GGUF; explicit RAM/disk/VRAM. **World Observatory** provenance + timestamps + uncertainty; no inferred-as-fact.
    **Finance** educational; `autoTradingAllowed=false`. **Screen explanation** secret redaction; no sensitive screenshots stored.
    **MiroFish/OASIS** honest status (adapter vs unconnected vs missing sidecar vs simulated). **Memory** uses existing governed authority;
    no independent unreviewed store. **Browser-crypto fix:** `engineeringOsEngine.ts` replaced Node `crypto.createHash` with a portable
    synchronous `sha256Hex` (matches Node; fixes browser `createHash is not a function`); verified 20/20 incoming tests + lint + build +
    headless-browser render with no console errors.
11. **`.aegis/`, secrets, migrations, DBs, audit logs, Jarvis UI, FastAPI backend, source provenance, license notices — NOT touched.**

## Per-file table (all 197 incoming + manifest; +8 `handoff` evidence; `original/` = byte-exact copy)

Original preserved at `audits/releases/2.4.0-ryoku-rc1/original/<path>`; integrated copy at `apps/aegis-2.4.0-rc1/<path>`;
repo-level merges as noted. `handoff/*` stored as release evidence.

| # | incoming path | collides? | classification |
|---|---|---|---|
| 1 | `.env.example` | no | build/runtime configuration |
| 2 | `.env.production.example` | no | build/runtime configuration |
| 3 | `.gitignore` | yes | existing tracked path requiring merge |
| 4 | `Makefile` | yes | existing tracked path requiring merge |
| 5 | `apps/desktop/src-tauri/Cargo.toml` | no | native integration |
| 6 | `apps/desktop/src-tauri/src/main.rs` | no | native integration |
| 7 | `apps/desktop/src-tauri/tauri.conf.json` | no | native integration |
| 8 | `apps/overlay/README.md` | yes | existing tracked path requiring merge |
| 9 | `apps/overlay/src/AegisOverlay.qml` | yes | existing tracked path requiring merge |
| 10 | `apps/overlay/src/aegis-overlay-gtk.py` | no | unsafe or redundant component requiring adaptation |
| 11 | `apps/overlay/src/aegis-overlay.qml` | no | unsafe or redundant component requiring adaptation |
| 12 | `apps/overlay/tests/BeneathTestWindow.qml` | yes | existing tracked path requiring merge |
| 13 | `apps/overlay/tests/clickthrough-manual-test.md` | yes | existing tracked path requiring merge |
| 14 | `architecture/feature-reconciliation-matrix.md` | yes | existing tracked path requiring merge |
| 15 | `architecture/final-integration-map.md` | no | release evidence/documentation |
| 16 | `audits/AGENT_SECURITY_REVIEW.md` | yes | existing tracked path requiring merge |
| 17 | `audits/API_RELEASE_AUDIT.md` | no | release evidence/documentation |
| 18 | `audits/EXPORT_READINESS.md` | no | release evidence/documentation |
| 19 | `audits/FINAL_RELEASE_VERIFICATION.md` | no | release evidence/documentation |
| 20 | `audits/MIROFISH_INTEGRATION_VERIFICATION.md` | yes | existing tracked path requiring merge |
| 21 | `audits/MULTI_AGENT_TEST_RESULTS.md` | yes | existing tracked path requiring merge |
| 22 | `audits/OASIS_INTEGRATION_VERIFICATION.md` | yes | existing tracked path requiring merge |
| 23 | `audits/TEST_MATRIX.md` | no | release evidence/documentation |
| 24 | `audits/TWO_TARGET_RELEASE_MATRIX.md` | no | release evidence/documentation |
| 25 | `audits/agent-runtime-compatibility.md` | yes | existing tracked path requiring merge |
| 26 | `audits/autostart-verification.md` | no | release evidence/documentation |
| 27 | `audits/desktop-release-verification.md` | yes | existing tracked path requiring merge |
| 28 | `audits/end-to-end-verification.md` | no | release evidence/documentation |
| 29 | `audits/engineering-labs-verification.md` | no | release evidence/documentation |
| 30 | `audits/export-license-inventory.md` | no | release evidence/documentation |
| 31 | `audits/export-reconciliation.md` | no | release evidence/documentation |
| 32 | `audits/export-secret-scan.md` | no | release evidence/documentation |
| 33 | `audits/export-third-party-notices.md` | no | release evidence/documentation |
| 34 | `audits/feature-reconciliation-matrix.md` | yes | existing tracked path requiring merge |
| 35 | `audits/final-api-coverage.md` | no | release evidence/documentation |
| 36 | `audits/final-backup-restore-report.md` | no | release evidence/documentation |
| 37 | `audits/final-feature-preservation.md` | no | release evidence/documentation |
| 38 | `audits/final-license-review.md` | no | release evidence/documentation |
| 39 | `audits/final-migration-report.md` | no | release evidence/documentation |
| 40 | `audits/final-privacy-review.md` | no | release evidence/documentation |
| 41 | `audits/final-route-coverage.json` | no | release evidence/documentation |
| 42 | `audits/final-security-review.md` | no | release evidence/documentation |
| 43 | `audits/finance-learning-verification.md` | no | release evidence/documentation |
| 44 | `audits/frontend-test-results.md` | no | release evidence/documentation |
| 45 | `audits/full-ui-route-verification.md` | no | release evidence/documentation |
| 46 | `audits/gemini-real-call-verification.md` | no | release evidence/documentation |
| 47 | `audits/hardware-doctor-verification.md` | no | release evidence/documentation |
| 48 | `audits/install-upgrade-rollback-verification.md` | no | release evidence/documentation |
| 49 | `audits/jarvis-api-dependency-map.md` | yes | existing tracked path requiring merge |
| 50 | `audits/jarvis-asset-and-license-inventory.md` | yes | existing tracked path requiring merge |
| 51 | `audits/jarvis-complete-feature-inventory.md` | no | release evidence/documentation |
| 52 | `audits/jarvis-complete-ui-inventory.md` | yes | existing tracked path requiring merge |
| 53 | `audits/jarvis-component-inventory.md` | no | release evidence/documentation |
| 54 | `audits/jarvis-feature-inventory.md` | yes | existing tracked path requiring merge |
| 55 | `audits/jarvis-feature-to-aegis-map.md` | no | release evidence/documentation |
| 56 | `audits/jarvis-route-inventory.json` | no | release evidence/documentation |
| 57 | `audits/jarvis-ui-route-map.json` | no | release evidence/documentation |
| 58 | `audits/jarvis-workflow-inventory.md` | no | release evidence/documentation |
| 59 | `audits/learning-system-review.md` | no | release evidence/documentation |
| 60 | `audits/license-inventory.md` | yes | existing tracked path requiring merge |
| 61 | `audits/local-inference-verification.md` | no | release evidence/documentation |
| 62 | `audits/low-resource-benchmark.md` | no | release evidence/documentation |
| 63 | `audits/merge-conflict-review.md` | no | release evidence/documentation |
| 64 | `audits/mirofish-license-review.md` | yes | existing tracked path requiring merge |
| 65 | `audits/mirofish-oasis-verification.md` | no | release evidence/documentation |
| 66 | `audits/mirofish-source-audit.md` | yes | existing tracked path requiring merge |
| 67 | `audits/native-build-verification.md` | yes | existing tracked path requiring merge |
| 68 | `audits/oasis-source-audit.md` | yes | existing tracked path requiring merge |
| 69 | `audits/omniswarm-verification.md` | no | release evidence/documentation |
| 70 | `audits/overlay-verification.md` | no | release evidence/documentation |
| 71 | `audits/pentagi-fork-audit.md` | yes | existing tracked path requiring merge |
| 72 | `audits/pentagi-isolation-verification.md` | no | release evidence/documentation |
| 73 | `audits/pentagi-security-review.md` | yes | existing tracked path requiring merge |
| 74 | `audits/release-verification.md` | yes | existing tracked path requiring merge |
| 75 | `audits/repository-intake.md` | yes | existing tracked path requiring merge |
| 76 | `audits/ryoku-plugin-installation.md` | yes | existing tracked path requiring merge |
| 77 | `audits/screen-explainer-verification.md` | no | release evidence/documentation |
| 78 | `audits/service-lifecycle-verification.md` | no | release evidence/documentation |
| 79 | `audits/target-a-build-verification.md` | no | release evidence/documentation |
| 80 | `audits/target-b-environment-report.md` | no | release evidence/documentation |
| 81 | `audits/typescript-verification.md` | no | release evidence/documentation |
| 82 | `audits/world-observatory-verification.md` | no | release evidence/documentation |
| 83 | `bin/aegis` | no | build/runtime configuration |
| 84 | `bun.lock` | no | build/runtime configuration |
| 85 | `docs/AEGIS_PRODUCT_VISION.md` | no | release evidence/documentation |
| 86 | `docs/AGENT_WORKFORCE_STATUS.md` | yes | existing tracked path requiring merge |
| 87 | `docs/BUILD_PROGRESS.md` | yes | existing tracked path requiring merge |
| 88 | `docs/EXPORT_GUIDE.md` | no | release evidence/documentation |
| 89 | `docs/MIROFISH_INTEGRATION_STATUS.md` | yes | existing tracked path requiring merge |
| 90 | `docs/OMNISWARM_ARCHITECTURE.md` | yes | existing tracked path requiring merge |
| 91 | `docs/ROBOTICS_ENGINEERING_LAB.md` | no | release evidence/documentation |
| 92 | `docs/api-contracts.md` | yes | existing tracked path requiring merge |
| 93 | `docs/architecture.md` | yes | existing tracked path requiring merge |
| 94 | `docs/developer-guide.md` | yes | existing tracked path requiring merge |
| 95 | `docs/floating-overlay.md` | yes | existing tracked path requiring merge |
| 96 | `docs/gemini-setup.md` | yes | existing tracked path requiring merge |
| 97 | `docs/installation-ryoku.md` | yes | existing tracked path requiring merge |
| 98 | `docs/integrations.md` | yes | existing tracked path requiring merge |
| 99 | `docs/learning-system.md` | yes | existing tracked path requiring merge |
| 100 | `docs/memory-model.md` | yes | existing tracked path requiring merge |
| 101 | `docs/pentagi-security-lab.md` | yes | existing tracked path requiring merge |
| 102 | `docs/privacy-model.md` | yes | existing tracked path requiring merge |
| 103 | `docs/recovery-and-rollback.md` | yes | existing tracked path requiring merge |
| 104 | `docs/security-model.md` | yes | existing tracked path requiring merge |
| 105 | `docs/troubleshooting.md` | yes | existing tracked path requiring merge |
| 106 | `docs/unification/API_CONTRACT_CATALOG.md` | no | release evidence/documentation |
| 107 | `docs/unification/DATA_OWNERSHIP_MATRIX.md` | no | release evidence/documentation |
| 108 | `docs/unification/FINAL_SYSTEM_STATUS.md` | no | release evidence/documentation |
| 109 | `docs/unification/INTEGRATION_DECISIONS.md` | no | release evidence/documentation |
| 110 | `docs/unification/JARVIS_INTEGRATION.md` | no | release evidence/documentation |
| 111 | `docs/unification/PENTAGI_SECURITY_LAB.md` | no | release evidence/documentation |
| 112 | `docs/unification/REPOSITORY_FORENSIC_AUDIT.md` | no | release evidence/documentation |
| 113 | `docs/unification/RYOKU_INTEGRATION.md` | no | release evidence/documentation |
| 114 | `docs/unification/SERVICE_OWNERSHIP_MATRIX.md` | no | release evidence/documentation |
| 115 | `docs/unification/TEST_EVIDENCE_REPORT.md` | no | release evidence/documentation |
| 116 | `docs/unification/UNIFIED_ARCHITECTURE.md` | no | release evidence/documentation |
| 117 | `docs/unification/UNIFIED_DEPLOYMENT.md` | no | release evidence/documentation |
| 118 | `docs/upgrade-and-recovery.md` | no | release evidence/documentation |
| 119 | `docs/user-guide.md` | yes | existing tracked path requiring merge |
| 120 | `handoff/API_CONTRACTS.md` | no | release evidence/documentation |
| 121 | `handoff/API_ENDPOINT_INVENTORY.json` | no | release evidence/documentation |
| 122 | `handoff/BASELINE.md` | no | release evidence/documentation |
| 123 | `handoff/ENVIRONMENT_SETUP.md` | no | release evidence/documentation |
| 124 | `handoff/EXPORT_MANIFEST.json` | no | release evidence/documentation |
| 125 | `handoff/FEATURE_PRESERVATION.json` | no | release evidence/documentation |
| 126 | `handoff/LEGAL_AND_SOURCE_OBLIGATIONS.md` | no | release evidence/documentation |
| 127 | `handoff/SOURCE_VERSION.txt` | no | release evidence/documentation |
| 128 | `index.html` | no | build/runtime configuration |
| 129 | `integrations/ryoku/ryoku-plugins/aegis/LICENSE` | no | unsafe or redundant component requiring adaptation |
| 130 | `integrations/ryoku/ryoku-plugins/aegis/README.md` | no | unsafe or redundant component requiring adaptation |
| 131 | `integrations/ryoku/ryoku-plugins/aegis/content/Panel.qml` | no | unsafe or redundant component requiring adaptation |
| 132 | `integrations/ryoku/ryoku-plugins/aegis/content/Widget.qml` | no | unsafe or redundant component requiring adaptation |
| 133 | `integrations/ryoku/ryoku-plugins/aegis/manifest.json` | no | unsafe or redundant component requiring adaptation |
| 134 | `integrations/ryoku/ryoku-plugins/aegis/service/Main.qml` | no | unsafe or redundant component requiring adaptation |
| 135 | `metadata.json` | no | build/runtime configuration |
| 136 | `package.json` | no | build/runtime configuration |
| 137 | `packaging/release/README.md` | no | native integration |
| 138 | `packaging/ryoku/aegis.desktop` | no | native integration |
| 139 | `packaging/systemd/aegis-core.service` | no | unsafe or redundant component requiring adaptation |
| 140 | `packaging/systemd/aegis-overlay.service` | no | unsafe or redundant component requiring adaptation |
| 141 | `public/showcase/THIRD_PARTY_NOTICES.md` | no | release evidence/documentation |
| 142 | `public/showcase/desktop.html` | no | new file with no existing path collision |
| 143 | `public/showcase/jarvis/10-dither.js` | no | new file with no existing path collision |
| 144 | `public/showcase/jarvis/12-sidekick.js` | no | new file with no existing path collision |
| 145 | `public/showcase/jarvis/agent-cards.js` | no | new file with no existing path collision |
| 146 | `public/showcase/jarvis/agent-home.js` | no | new file with no existing path collision |
| 147 | `public/showcase/jarvis/agent-panel.js` | no | new file with no existing path collision |
| 148 | `public/showcase/jarvis/agent-tools.js` | no | new file with no existing path collision |
| 149 | `public/showcase/jarvis/agent.js` | no | new file with no existing path collision |
| 150 | `public/showcase/jarvis/ask-bar.js` | no | new file with no existing path collision |
| 151 | `public/showcase/jarvis/core.js` | no | new file with no existing path collision |
| 152 | `public/showcase/jarvis/glass.js` | no | new file with no existing path collision |
| 153 | `public/showcase/jarvis/host.js` | no | new file with no existing path collision |
| 154 | `public/showcase/jarvis/ink.js` | no | new file with no existing path collision |
| 155 | `public/showcase/jarvis/ink3d.js` | no | new file with no existing path collision |
| 156 | `public/showcase/jarvis/jarvis.js` | no | new file with no existing path collision |
| 157 | `public/showcase/jarvis/markdown.js` | no | new file with no existing path collision |
| 158 | `public/showcase/jarvis/minis.js` | no | new file with no existing path collision |
| 159 | `public/showcase/jarvis/notch.js` | no | new file with no existing path collision |
| 160 | `public/showcase/jarvis/pen.js` | no | new file with no existing path collision |
| 161 | `public/showcase/jarvis/people.js` | no | new file with no existing path collision |
| 162 | `public/showcase/jarvis/sfx.js` | no | new file with no existing path collision |
| 163 | `public/showcase/jarvis/sidebar.js` | no | new file with no existing path collision |
| 164 | `public/showcase/jarvis/voice-out.js` | no | new file with no existing path collision |
| 165 | `public/showcase/jarvis/world.js` | no | new file with no existing path collision |
| 166 | `public/showcase/onboarding/fonts/OFL-Doto.txt` | no | new file with no existing path collision |
| 167 | `public/showcase/onboarding/fonts/OFL-MartianMono.txt` | no | new file with no existing path collision |
| 168 | `public/showcase/onboarding/fonts/OFL-ReadexPro.txt` | no | new file with no existing path collision |
| 169 | `public/showcase/onboarding/fonts/doto.woff2` | no | new file with no existing path collision |
| 170 | `public/showcase/onboarding/fonts/martian-mono.woff2` | no | new file with no existing path collision |
| 171 | `public/showcase/onboarding/fonts/readex-pro-arabic.woff2` | no | new file with no existing path collision |
| 172 | `public/showcase/onboarding/index.html` | no | new file with no existing path collision |
| 173 | `public/showcase/onboarding/onboarding.css` | no | new file with no existing path collision |
| 174 | `public/showcase/onboarding/onboarding.js` | no | new file with no existing path collision |
| 175 | `public/showcase/panel/index.html` | no | new file with no existing path collision |
| 176 | `public/showcase/panel/panel.css` | no | new file with no existing path collision |
| 177 | `public/showcase/panel/panel.js` | no | new file with no existing path collision |
| 178 | `public/showcase/panel/whatsnew.json` | no | new file with no existing path collision |
| 179 | `scripts/build-release-handoff.ts` | no | build/runtime configuration |
| 180 | `scripts/target-b-install-ryoku.sh` | no | unsafe or redundant component requiring adaptation |
| 181 | `scripts/target-b-preflight-and-reconcile.sh` | no | unsafe or redundant component requiring adaptation |
| 182 | `server.ts` | no | unsafe or redundant component requiring adaptation |
| 183 | `src/App.tsx` | no | new file with no existing path collision |
| 184 | `src/components/AegisEngineeringWorkspaces.tsx` | no | new file with no existing path collision |
| 185 | `src/components/AegisExecutivePanels.tsx` | no | new file with no existing path collision |
| 186 | `src/components/AegisFloatingOverlay.tsx` | no | new file with no existing path collision |
| 187 | `src/components/AegisLearningAndSearch.tsx` | no | new file with no existing path collision |
| 188 | `src/components/AegisOmniswarmPanels.tsx` | no | new file with no existing path collision |
| 189 | `src/components/JarvisControlPanels.tsx` | no | new file with no existing path collision |
| 190 | `src/components/JarvisDitherAvatar.tsx` | no | new file with no existing path collision |
| 191 | `src/core/aegisEngine.test.ts` | no | new file with no existing path collision |
| 192 | `src/core/aegisEngine.ts` | no | new file with no existing path collision |
| 193 | `src/core/engineeringOsEngine.ts` | no | new file with no existing path collision |
| 194 | `src/core/omniswarmEngine.ts` | no | new file with no existing path collision |
| 195 | `src/index.css` | no | new file with no existing path collision |
| 196 | `src/main.tsx` | no | new file with no existing path collision |
| 197 | `tsconfig.json` | no | build/runtime configuration |
| 198 | `vite.config.ts` | no | build/runtime configuration |

## The 47 colliding tracked paths (reviewed; repo original preserved; incoming preserved nested + evidence)

| colliding path | merge action |
|---|---|
| `apps/overlay/README.md` | SEMANTIC MERGE: repo apps/overlay unchanged; incoming preserved nested + evidence; BeneathTestWindow + manual test kept |
| `apps/overlay/src/AegisOverlay.qml` | SEMANTIC MERGE: repo apps/overlay unchanged; incoming preserved nested + evidence; BeneathTestWindow + manual test kept |
| `apps/overlay/tests/BeneathTestWindow.qml` | SEMANTIC MERGE: repo apps/overlay unchanged; incoming preserved nested + evidence; BeneathTestWindow + manual test kept |
| `apps/overlay/tests/clickthrough-manual-test.md` | SEMANTIC MERGE: repo apps/overlay unchanged; incoming preserved nested + evidence; BeneathTestWindow + manual test kept |
| `architecture/feature-reconciliation-matrix.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/agent-runtime-compatibility.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/AGENT_SECURITY_REVIEW.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/desktop-release-verification.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/feature-reconciliation-matrix.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/jarvis-api-dependency-map.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/jarvis-asset-and-license-inventory.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/jarvis-complete-ui-inventory.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/jarvis-feature-inventory.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/license-inventory.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/MIROFISH_INTEGRATION_VERIFICATION.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/mirofish-license-review.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/mirofish-source-audit.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/MULTI_AGENT_TEST_RESULTS.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/native-build-verification.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/OASIS_INTEGRATION_VERIFICATION.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/oasis-source-audit.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/pentagi-fork-audit.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/pentagi-security-review.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/release-verification.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/repository-intake.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `audits/ryoku-plugin-installation.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/AGENT_WORKFORCE_STATUS.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/api-contracts.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/architecture.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/BUILD_PROGRESS.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/developer-guide.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/floating-overlay.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/gemini-setup.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/installation-ryoku.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/integrations.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/learning-system.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/memory-model.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/MIROFISH_INTEGRATION_STATUS.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/OMNISWARM_ARCHITECTURE.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/pentagi-security-lab.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/privacy-model.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/recovery-and-rollback.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/security-model.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/troubleshooting.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `docs/user-guide.md` | PRESERVE BOTH: repo historical doc unchanged; incoming preserved nested + under release evidence |
| `.gitignore` | MERGED: repo exclusions kept + incoming added; originals preserved |
| `Makefile` | MERGED: existing targets kept + incoming namespaced; incoming preserved nested |
