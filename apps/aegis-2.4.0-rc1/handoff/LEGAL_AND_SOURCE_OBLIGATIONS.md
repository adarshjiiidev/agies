# Phase 05 — Legal & Source Obligations for Distribution

1. **No Claim of Legal Clearance:** This engineering handoff inventories licenses and enforces architectural boundaries but does not constitute legal review.
2. **AGPL-3.0 Source Availability:** Because Jarvis UI and MiroFish carry `AGPL-3.0-only` obligations, any network-accessible or distributed deployment must make the complete corresponding source code (including `AEGIS_EXPORT.zip`) available under AGPL-3.0.
3. **No Bundled Model Weights:** No third-party GGUF model weights are bundled in `AEGIS_EXPORT.zip`. Users explicitly review model size, license, and RAM/VRAM requirements before approving any download under L5 governance.
4. **Separate Service Boundaries:** MiroFish (Python 3.11–3.12) and PentAGI (isolated container runtime) are maintained via explicit API/adapter boundaries rather than vendoring incompatible binaries.
