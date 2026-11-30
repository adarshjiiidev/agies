# Ryoku Linux Installation & Desktop Setup (`docs/installation-ryoku.md`)

## 1. Prerequisites
- Ryoku Linux `1.1.0+` (Hyprland, Niri, or Wayfire compositor; Quickshell bar).
- Node.js `22+` (`tsx`, `npm`).
- Optional: Local `ollama` (`127.0.0.1:11434`), `VoiceStudio` (`127.0.0.1:8008`), or rootless `podman`/`docker` for PentAGI Security Lab workers.

## 2. Install AEGIS Runtime & CLI
```bash
npm install
npm run build
chmod +x bin/aegis
install -Dm755 bin/aegis ~/.local/bin/aegis
install -Dm644 packaging/ryoku/aegis.desktop ~/.local/share/applications/aegis.desktop
```

## 3. Validate & Install Quickshell Bar Plugin
```bash
mkdir -p "$(xdg-user-dir DOCUMENTS 2>/dev/null || echo "$HOME/Documents")/ryoku-plugins"
cp -r integrations/ryoku/ryoku-plugins/aegis "$(xdg-user-dir DOCUMENTS 2>/dev/null || echo "$HOME/Documents")/ryoku-plugins/aegis"
ryoku plugin validate "$(xdg-user-dir DOCUMENTS 2>/dev/null || echo "$HOME/Documents")/ryoku-plugins/aegis"
ryoku plugin add "$(xdg-user-dir DOCUMENTS 2>/dev/null || echo "$HOME/Documents")/ryoku-plugins/aegis" --bar --yes
```

## 4. Rashin & Prowl Coexistence
AEGIS defaults to `adapter` mode—leaving any installed Ryoku Rashin or Prowl services intact and consuming Prowl only as an optional local code-index/model gateway behind AEGIS L3/L5 policies.
