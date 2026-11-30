// ============================================================================
// AEGIS Native Wayland Always-Floating Transparent Overlay (Quickshell / Qt6)
// Layer-Shell Namespace: "aegis-overlay" · Layer: WlrLayer.Overlay
// Click-Through Protocol: wl_surface.set_input_region via Quickshell Region
// ============================================================================
import QtQuick
import QtQuick.Layouts
import QtQuick.Controls
import Quickshell
import Quickshell.Io
import Quickshell.Wayland

PanelWindow {
    id: overlayWindow
    color: "transparent"

    WlrLayershell.namespace: "aegis-overlay"
    WlrLayershell.layer: WlrLayer.Overlay
    WlrLayershell.keyboardFocus: overlayWindow.clickThrough
        ? WlrKeyboardFocus.None
        : WlrKeyboardFocus.OnDemand
    exclusiveZone: 0

    anchors {
        top: true
        right: true
    }

    margins {
        top: 56
        right: 24
    }

    property bool overlayVisible: true
    property bool clickThrough: false
    property real panelOpacity: 0.82
    property string activeMode: "compact" // "compact" | "expanded" | "full"
    property string activeLook: "JARVIS"
    property string privacyTier: "P0"
    property string lastReply: "AEGIS L1-L6 Core online. Press Alt+Shift+C to toggle click-through."

    visible: overlayVisible
    implicitWidth: activeMode === "compact" ? 380 : (activeMode === "expanded" ? 440 : 540)
    implicitHeight: activeMode === "compact" ? 132 : (activeMode === "expanded" ? 460 : 640)

    // Real Wayland input-region mask: empty Region when clickThrough=true so pointer events pass to underlying windows
    mask: Region {
        item: overlayWindow.clickThrough ? emptyClickThroughItem : interactiveCard
    }

    Item {
        id: emptyClickThroughItem
        width: 0
        height: 0
    }

    Process {
        id: statePoller
        command: ["curl", "-fsS", "http://127.0.0.1:3000/api/aegis/overlay"]
        stdout: SplitParser {
            onRead: data => {
                try {
                    const parsed = JSON.parse(data);
                    if (parsed && parsed.ok && parsed.overlay) {
                        overlayWindow.overlayVisible = parsed.overlay.visible;
                        overlayWindow.clickThrough = parsed.overlay.clickThrough;
                        overlayWindow.panelOpacity = Math.max(0.3, Math.min(1.0, parsed.overlay.opacity / 100.0));
                        overlayWindow.activeMode = parsed.overlay.mode;
                        overlayWindow.activeLook = parsed.companionName || "JARVIS";
                        overlayWindow.privacyTier = parsed.privacyTier || "P0";
                    }
                } catch (e) {}
            }
        }
    }

    Timer {
        interval: 2000
        running: true
        repeat: true
        triggeredOnStart: true
        onTriggered: statePoller.running = true
    }

    Rectangle {
        id: interactiveCard
        anchors.fill: parent
        radius: 14
        color: Qt.rgba(0.055, 0.067, 0.098, overlayWindow.panelOpacity)
        border.width: 1
        border.color: overlayWindow.clickThrough
            ? Qt.rgba(0.96, 0.62, 0.04, 0.55)
            : Qt.rgba(0.22, 0.74, 0.97, 0.45)

        ColumnLayout {
            anchors.fill: parent
            anchors.margins: 14
            spacing: 10

            RowLayout {
                Layout.fillWidth: true
                spacing: 8

                Rectangle {
                    width: 10
                    height: 10
                    radius: 5
                    color: overlayWindow.clickThrough ? "#f59e0b" : "#10b981"
                }

                Text {
                    text: overlayWindow.activeLook + " · AEGIS OVERLAY (" + overlayWindow.privacyTier + ")"
                    color: "#f8fafc"
                    font.pixelSize: 12
                    font.bold: true
                }

                Item { Layout.fillWidth: true }

                Text {
                    text: overlayWindow.clickThrough
                        ? "CLICK-THROUGH (Alt+Shift+C)"
                        : Math.round(overlayWindow.panelOpacity * 100) + "% GLASS"
                    color: overlayWindow.clickThrough ? "#fbbf24" : "#38bdf8"
                    font.pixelSize: 10
                    font.family: "monospace"
                }
            }

            Text {
                Layout.fillWidth: true
                text: overlayWindow.lastReply
                color: "#cbd5e1"
                font.pixelSize: 11
                wrapMode: Text.WordWrap
                maximumLineCount: overlayWindow.activeMode === "compact" ? 2 : 12
            }
        }
    }
}
