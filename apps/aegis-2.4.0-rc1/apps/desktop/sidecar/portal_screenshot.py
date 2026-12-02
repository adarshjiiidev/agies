#!/usr/bin/env python3
"""XDG Desktop Portal Screenshot helper for AEGIS (Wayland-native, race-free).
Outputs a single JSON line to stdout. Never logs image bytes.
"""
import json
import os
import shutil
import sys
import time
import urllib.parse

def main():
    interactive = "--interactive" in sys.argv
    timeout_s = 30
    try:
        import gi
        gi.require_version("Gio", "2.0")
        from gi.repository import Gio, GLib
    except Exception as e:
        print(json.dumps({"ok": False, "status": "portal_unavailable", "error": str(e)}))
        return 1

    bus = Gio.bus_get_sync(Gio.BusType.SESSION, None)
    unique = bus.get_unique_name().lstrip(":").replace(".", "_")
    token = f"aegis_{os.getpid()}_{int(time.time() * 1000)}"
    req_path = f"/org/freedesktop/portal/desktop/request/{unique}/{token}"

    loop = GLib.MainLoop()
    result = {"ok": False, "status": "timeout"}

    def on_response(_conn, _sender, _path, _iface, _signal, params):
        code, data = params.unpack()
        if code == 0:
            uri = data.get("uri", "")
            src = urllib.parse.unquote(urllib.parse.urlparse(uri).path) if uri.startswith("file://") else ""
            if src and os.path.isfile(src):
                cap_dir = "/tmp/opencode/aegis-captures"
                os.makedirs(cap_dir, mode=0o700, exist_ok=True)
                os.chmod(cap_dir, 0o700)
                dst = os.path.join(cap_dir, f"portal-{int(time.time() * 1000)}.png")
                shutil.move(src, dst)
                os.chmod(dst, 0o600)
                result.update({"ok": True, "status": "captured", "path": dst, "bytes": os.path.getsize(dst)})
            else:
                result.update({"ok": False, "status": "empty_uri"})
        elif code == 1:
            result.update({"ok": False, "status": "user_cancelled"})
        else:
            result.update({"ok": False, "status": "permission_denied", "code": int(code)})
        loop.quit()

    sub_id = bus.signal_subscribe(
        "org.freedesktop.portal.Desktop",
        "org.freedesktop.portal.Request",
        "Response",
        req_path,
        None,
        Gio.DBusSignalFlags.NO_MATCH_RULE,
        on_response,
    )

    def on_timeout():
        loop.quit()
        return False

    GLib.timeout_add_seconds(timeout_s, on_timeout)

    try:
        bus.call_sync(
            "org.freedesktop.portal.Desktop",
            "/org/freedesktop/portal/desktop",
            "org.freedesktop.portal.Screenshot",
            "Screenshot",
            GLib.Variant("(sa{sv})", ("", {
                "handle_token": GLib.Variant("s", token),
                "interactive": GLib.Variant("b", interactive),
            })),
            GLib.VariantType("(o)"),
            Gio.DBusCallFlags.NONE,
            10_000,
            None,
        )
        loop.run()
    except Exception as e:
        result = {"ok": False, "status": "portal_error", "error": str(e)[:200]}
    finally:
        bus.signal_unsubscribe(sub_id)

    print(json.dumps(result))
    return 0 if result.get("ok") else 1

if __name__ == "__main__":
    sys.exit(main())
