# Jarvis Feature Inventory

All capabilities discovered by source inspection of `sources/jarvis` (not README-only). Classified in `architecture/feature-reconciliation-matrix.md`.

## Core companion
- Desktop Sidekick ("Jarvis") roaming canvas, ink drawing, pen, minis, notch, people, world, agent cards, agent home, agent tools, ask bar, voice-out, SFX, markdown, glass/dither rendering, hotkeys
- Tauri native shell: sidecar (gg-agent), voice, voice-win, hands, hands-win, buddy, click-through hit regions, Linux X11/Wayland support, panel window, onboarding window
- Showcase + slides deck

## Panel (Control Panel) — pages
Home · Memory (facts, commitments, jobs, savedKey) · Abilities (skills, learnSkills, connections/MCP, second brain) · Model (providers, models, local servers Ollama/LM Studio + custom, API keys, kinds, reasoning levels, on/off, signedIn) · Appearance · Speaking · Listening · Shortcuts · General · Second brain (create/existing, locations SB_LOCS, saved/using) · What's new

## Providers seen in UI (panel preview + code)
anthropic · openai · gemini · moonshot/kimi · local (Ollama/LM Studio/custom OpenAI-compatible) · xAI · GLM(Z.ai) · MiniMax · Xiaomi · DeepSeek · Sakana · OpenRouter · Hugging Face · fish (voice) · (Prowl-style local gateways treated as local servers)

## Modalities
voice control + voice model download, speaking, listening, microphone (requestFramePermissions), screenshots/hands, ink, image attach, second brain, slides

## Backend (retained via AEGIS contracts)
static server with safe path resolution · /api/health · provider key proxy · (Tauri) sidecar protocol · skills remote loading

See `jarvis-complete-ui-inventory.md`, `jarvis-api-dependency-map.md`, `jarvis-asset-and-license-inventory.md`.
