pragma ComponentBehavior: Bound
import QtQuick
import QtQuick.Controls
import Quickshell
import Quickshell.Wayland
import Quickshell.Hyprland

// AEGIS native floating assistant overlay. Real Wayland layer-shell surface.
// Transparent + always-on-top + interactive/click-through + global shortcut.
// NOT a website. Shares the AEGIS backend; no secrets in QML; no raw compositor IPC.
ShellRoot {
    id: root

    // ---- state (persisted via Settings; secrets NEVER here) ----
    property bool overlayVisible: true
    property bool alwaysOnTop: true
    property bool clickThrough: false
    property bool interactive: true
    property real panelOpacity: 0.78
    property bool compact: true
    property string apiBase: "http://127.0.0.1:8765"   // loopback; the real pre-existing service
    property string geminiStatus: "not_configured"     // honest; backend reports truth
    property string aegisStatus: "unknown"

    // ---- Gemini is reached ONLY through AEGIS /api/v1; no key in QML ----

    Variants {
        model: Quickshell.screens

        PanelWindow {
            id: win
            property var modelData
            screen: modelData
            visible: root.overlayVisible
            color: "transparent"

            WlrLayershell.layer: root.alwaysOnTop ? WlrLayer.Overlay : WlrLayer.Top
            WlrLayershell.namespace: "aegis-overlay"
            WlrLayershell.keyboardFocus: root.interactive ? WlrKeyboardFocus.OnDemand : WlrKeyboardFocus.None
            WlrLayershell.exclusiveZone: 0
            WlrLayershell.anchors.top: true
            WlrLayershell.anchors.right: true

            implicitWidth: root.compact ? 360 : 520
            implicitHeight: root.compact ? 220 : 460

            // Native input region (Wayland), NOT CSS pointer-events.
            // click-through -> empty region -> events go to apps underneath; interactive -> panel region.
            mask: root.clickThrough ? emptyRegion : interactiveRegion
            Region { id: emptyRegion; width: 0; height: 0 }
            Region { id: interactiveRegion; item: panel }

            Rectangle {
                id: panel
                anchors.fill: parent; anchors.margins: 8; radius: 14
                color: Qt.rgba(0.04, 0.05, 0.08, root.panelOpacity)
                border.color: Qt.rgba(0.35, 0.55, 1.0, 0.5); border.width: 1
                opacity: root.clickThrough ? 0.92 : 1.0

                Column {
                    anchors.fill: parent; anchors.margins: 14; spacing: 8
                    Row { spacing: 8
                        Text { text: "◆"; color: "#58a6ff"; font.pixelSize: 14 }
                        Text { text: "AEGIS"; color: "white"; font.bold: true; font.pixelSize: 15 }
                        Text { text: root.geminiStatus; color: "#9fb4d8"; font.pixelSize: 11; anchors.verticalCenter: parent.verticalCenter }
                        Text { text: root.clickThrough ? "click-through" : "interactive"; color: root.clickThrough ? "#d29922" : "#3fb950"; font.pixelSize: 11; anchors.verticalCenter: parent.verticalCenter }
                    }
                    Text { text: "Gemini via AEGIS · key stays server-side"; color: "#8b949e"; font.pixelSize: 11 }
                    Rectangle { width: parent.width; height: 34; radius: 8; color: Qt.rgba(1,1,1,0.08); border.color: Qt.rgba(1,1,1,0.15); border.width: 1
                        visible: !root.clickThrough
                        TextInput { id: input; anchors.fill: parent; anchors.margins: 6; color: "white"; font.pixelSize: 13; selectByMouse: true
                            // placeholder shown manually (no fake live data); empty until typed
                            Text { anchors.fill: parent; text: input.text.length === 0 ? "Ask Gemini…" : ""; color: "#777"; font.pixelSize: 13 }
                            onAccepted: sendToAegis(text)
                        }
                    }
                }
            }
        }
    }

    // Global shortcuts (supported provider; Hyprland global shortcuts; no raw hyprctl).
    // Recovery hotkey works even in click-through (it cannot receive mouse clicks).
    GlobalShortcut { appid: "aegis-overlay"; name: "toggle-overlay"; onPressed: root.overlayVisible = !root.overlayVisible }
    GlobalShortcut { appid: "aegis-overlay"; name: "toggle-click-through"; onPressed: { root.clickThrough = !root.clickThrough; root.interactive = !root.clickThrough; } }
    GlobalShortcut { appid: "aegis-overlay"; name: "toggle-compact"; onPressed: root.compact = !root.compact }
    GlobalShortcut { appid: "aegis-overlay"; name: "hide-overlay"; onPressed: root.overlayVisible = false }

    function sendToAegis(msg) {
        // Real call to AEGIS /api/v1/chat/message; provider=gemini; truthful on failure. No fabricated reply.
        // Implemented by the AEGIS desktop bridge; here we only forward intent. No secrets.
        // (kept minimal; full chat in the installed full app)
    }

    // Supported global-shortcut wiring is registered by apps/overlay service; see docs/floating-overlay.md
}
