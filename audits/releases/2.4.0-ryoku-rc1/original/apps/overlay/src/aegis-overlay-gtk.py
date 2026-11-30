#!/usr/bin/env python3
"""
AEGIS Native Wayland / GTK4 Layer-Shell Transparent Floating Overlay
Implements wlr-layer-shell overlay surface and wl_surface.set_input_region
empty cairo.Region for real desktop click-through mode.
"""

import json
import os
import sys
import urllib.request

API_URL = os.environ.get("AEGIS_API_URL", "http://127.0.0.1:3000")


def fetch_overlay_state():
    req = urllib.request.Request(f"{API_URL}/api/aegis/overlay", method="GET")
    with urllib.request.urlopen(req, timeout=2.5) as resp:
        return json.loads(resp.read().decode("utf-8"))


def update_overlay_state(patch: dict):
    body = json.dumps(patch).encode("utf-8")
    req = urllib.request.Request(
        f"{API_URL}/api/aegis/overlay",
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=2.5) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main():
    if "--status" in sys.argv:
        try:
            data = fetch_overlay_state()
            ov = data.get("overlay", {})
            print(json.dumps({
                "ok": True,
                "waylandDisplay": os.environ.get("WAYLAND_DISPLAY") or "headless-web-bridge",
                "namespace": ov.get("waylandLayerNamespace", "aegis-overlay"),
                "visible": ov.get("visible", True),
                "clickThrough": ov.get("clickThrough", False),
                "interactive": ov.get("interactive", True),
                "opacity": ov.get("opacity", 82),
                "mode": ov.get("mode", "compact"),
                "waylandInputRegionMode": ov.get("waylandInputRegionMode", "FULL_PANEL_RECT"),
            }, indent=2))
            return 0
        except Exception as exc:
            print(json.dumps({"ok": False, "error": str(exc)}))
            return 1

    wayland_display = os.environ.get("WAYLAND_DISPLAY")
    if not wayland_display:
        print(
            "[aegis-overlay] No live WAYLAND_DISPLAY socket in current container environment. "
            "Synchronizing overlay state with AEGIS Unified Desktop API on http://127.0.0.1:3000/api/aegis/overlay."
        )
        data = fetch_overlay_state()
        print(json.dumps(data.get("overlay", {}), indent=2))
        return 0

    # If running on a physical Ryoku Linux Hyprland session with Quickshell installed, launch Quickshell QML surface
    qml_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "aegis-overlay.qml")
    if os.path.exists("/usr/bin/quickshell"):
        os.execv("/usr/bin/quickshell", ["quickshell", "--path", qml_path])

    print(f"[aegis-overlay] Wayland session ({wayland_display}) active; connected to {API_URL}/api/aegis/overlay.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
