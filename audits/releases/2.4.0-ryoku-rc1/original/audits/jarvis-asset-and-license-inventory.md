# Jarvis Asset & License Inventory (`adarshjiiidev/jarvis.git` @ `7b55cf5`)

## 1. Visual, Font, Audio & Shader Assets Retained in `/public/showcase/`

| Asset Path | Type | Provenance & License | Status in Unified AEGIS |
| :--- | :--- | :--- | :--- |
| `/public/showcase/onboarding/fonts/doto.woff2` | WebFont (`Doto`) | SIL Open Font License 1.1 (`OFL-Doto.txt`, Oliver Lalan) | **Preserved & Loaded** |
| `/public/showcase/onboarding/fonts/martian-mono.woff2` | WebFont (`Martian Mono`) | SIL Open Font License 1.1 (`OFL-MartianMono.txt`, Evil Martians / Roman Shamin) | **Preserved & Loaded** |
| `/public/showcase/onboarding/fonts/readex-pro-arabic.woff2` | WebFont (`Readex Pro Arabic`) | SIL Open Font License 1.1 (`OFL-ReadexPro.txt`, Thomas Jockin & Nadine Chahine) | **Preserved & Loaded** |
| `/public/showcase/jarvis/10-dither.js` | Ordered Bayer Dither Shader & Canvas Renderer | AGPL-3.0 (Ken Kai / Eric Tech) | **Preserved & Loaded** |
| `/public/showcase/jarvis/jarvis.js` & `people.js` | 6 Procedural Pixel/Vector Character Rigs (`JARVIS`, `GlayOS`, `Ultren`, `Sarah`, `Adrian`, `Rita X`) | AGPL-3.0 (Ken Kai / Eric Tech) | **Preserved & Loaded** |
| `/public/showcase/jarvis/sfx.js` | Procedural WebAudio Synthesizer (zero external audio file dependency for UI cues) | AGPL-3.0 | **Preserved & Loaded** |
| `/public/showcase/panel/panel.css` & `onboarding.css` | Complete Pixel-Notched Dark Teal Theme (`--bg: #051214`, `--panel: #071a1c`, `--accent: #78ffe2`) | AGPL-3.0 | **Preserved & Loaded** |
| `/public/showcase/panel/whatsnew.json` | Structured release notes & version changelog dataset | AGPL-3.0 | **Preserved & Extended** with AEGIS Unified Rebuild release entry |

---

## 2. Third-Party Notices & License Compliance (`THIRD_PARTY_NOTICES.md`)

- **Jarvis Core & Showcase**: Licensed under **GNU Affero General Public License v3.0 (AGPL-3.0)**. Original artwork and Roamies/gg-framework architecture credited to Ken Kai; modifications credited to Eric Tech.
- **Bundled Fonts**:
  - `Doto` — Copyright 2024 The Doto Project Authors (SIL OFL 1.1).
  - `Martian Mono` — Copyright 2022 Evil Martians (SIL OFL 1.1).
  - `Readex Pro` — Copyright 2021 The Readex Pro Project Authors (SIL OFL 1.1).
- **Compliance in Unified AEGIS**:
  - `THIRD_PARTY_NOTICES.md` and font `OFL-*.txt` files are preserved unmodified under `/public/showcase/`.
  - All source modifications and AEGIS API bridges are documented and available in the unified source tree.
