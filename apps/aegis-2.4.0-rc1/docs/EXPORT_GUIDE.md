# AEGIS Export Guide & Post-Export Ryoku Linux Testing Plan

## 1. Exporting from Google AI Studio (Target A → Target B)
1. Export the complete repository ZIP or push to your authorized GitHub repository.
2. Transfer to `/home/adarshjii/Projects/agies` on your Ryoku Linux workstation.
3. Copy `.env.example` to `.env` and configure `GEMINI_API_KEY` on the local server environment if cloud P1/P2 interactions are desired.

## 2. Post-Export Local Phases (Ryoku Linux Target B)
- **Local Phase A (Environment Inspection)**: Run `bin/aegis doctor` to inspect Ryoku version, Hyprland, Quickshell, Python, Node, Rust/Cargo, SQLite, RAM, and disk space.
- **Local Phase B (FastAPI AEGIS Core Connection)**: Connect through the canonical `/api/aegis/*` contracts without creating duplicate identity or memory databases.
- **Local Phase C & D (Native Desktop & Wayland Floating Overlay)**: Load `/ryoku-plugin/aegis-overlay/AegisFloatingOverlay.qml` inside Quickshell and physically verify `wl_surface.set_input_region` click-through and `Alt+Shift+C` recovery over underlying windows.
- **Local Phase E (Local GGUF Inference)**: Start `llama.cpp` (`127.0.0.1:8080`) or `Ollama` (`127.0.0.1:11434`) with `Qwen2.5-Coder-3B-Instruct-Q4_K_M.gguf` under the `Minimal` (1 worker) or `Balanced` (2 workers) profile.
- **Local Phase F & G (Screen Explanation & Robotics Toolchains)**: Test `Alt+Shift+S` window capture with local OCR secret redaction, and provision ROS 2 Jazzy via `distrobox create -i ros:jazzy-ros-base -n aegis-ros2`.
