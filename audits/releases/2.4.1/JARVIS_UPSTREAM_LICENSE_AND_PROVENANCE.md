# JARVIS_UPSTREAM_LICENSE_AND_PROVENANCE — af7465f

## Exact source
- Repository: `https://github.com/EricTechPro/jarvis` (canonical; no other Jarvis repo used).
- Commit: `af7465f849d64f9bfffef4519e50ca0d4670e23e`, branch `main`, 2026-11-27T01:23:01-07:00, author Eric Tech.
- Local checkout: `/home/adarshjii/Projects/jarvis-upstream` (read-only; backup of git metadata in `~/.aegis-integration-backups/jarvis-upstream-forensics-20261201T104443Z/`).
- Upstream license: **GNU AGPL-3.0** (`LICENSE` full text). Third-party notices: `THIRD_PARTY_NOTICES.md`.

## Third-party notices (from actual file)
Tauri 2 (MIT OR Apache-2.0), Node.js v24.22.2 (MIT), `@kenkaiiii/gg-agent`/gg-ai/gg-core 5.108.0 (AGPL-3.0-only), zod 4.6.7 (MIT), `@anthropic-ai/claude-agent-sdk` 0.3.321 (proprietary Anthropic terms), Claude Code (Anthropic terms), Doto/Martian Mono/Readex Pro (SIL OFL 1.1, texts in `showcase/onboarding/fonts/`), Natural Earth 1:110m (public domain), NVIDIA Parakeet TDT 0.6B v3 ONNX (CC BY 4.0, downloaded at setup, **not downloaded by AEGIS**), MSVC redistributable code, parakeet-rs 0.4.3 (MIT OR Apache-2.0). `showcase/tauri/sidecar/package.json` declares `AGPL-3.0-only`; `src-tauri/Cargo.toml` declares `AGPL-3.0-only`, package `jarvis` v0.2.12.

## Vendored copy provenance
`apps/desktop/ui` contains byte-identical `LICENSE.jarvis` and `THIRD_PARTY_NOTICES.jarvis.md` duplicates of upstream. 403/407 common files are byte-identical. The vendored tree = `af7465f` + child `7b55cf5` additions + AEGIS bridge/pages/design tokens.
**Discrepancy found:** `apps/desktop/PROVENANCE.md` describes an "unmodified baseline" and only three AEGIS additions. In fact AEGIS added `gemini.html`, `learning.html`, `projects.html`, `favicon.ico`, `jarvis-design.css`, `jarvis-tokens.json`, license duplicates, and injected bridge script tags into 5 HTML files; 4 shell scripts lost executable bits; 10 upstream CI/governance files are absent. This report supersedes that claim for provenance accuracy.

## Obligations
- AGPL §5/§13: modified/derived files (injected HTML, `jarvis-design.css`, `jarvis-tokens.json`, `aegis-bridge.js`, new adaptation module `jarvis_governance.py` where it derives from upstream safety logic) must carry modification notices and remain under a compatible license; network deployment must offer Corresponding Source. AEGIS already keeps full source in-repo, but notices should be preserved in reports (this file).
- Preserve all LICENSE/OFL/NOTICE files; do not relicense upstream components; no fabricated attribution. `LICENSE.jarvis` and `THIRD_PARTY_NOTICES.jarvis.md` untouched.
- Upstream README/product name "Jarvis" belongs to Eric Tech; AEGIS UI labels are "JARVIS / AEGIS" with provenance in footer and this report. We do not claim the recreated AEGIS components are upstream-original.

## Security/provenance note
No remote install script (`get.sh`, `get.ps1`, `build.sh`, `bundle.sh`, `fetch-node.sh`) was executed; only `npm ci` and `npm test` in the isolated `showcase/tauri/sidecar` directory. No API key was used or stored; no credential appears in any report.
