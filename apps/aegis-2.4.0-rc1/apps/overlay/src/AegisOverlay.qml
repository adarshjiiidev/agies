// ============================================================================
// AEGIS Native Wayland Always-Floating Transparent Overlay (Quickshell / Qt6)
// File: apps/overlay/src/AegisOverlay.qml
// Layer-Shell Namespace: "aegis-overlay" · Layer: WlrLayer.Overlay
// Click-Through Protocol: wl_surface.set_input_region via Quickshell Region
// Target B Service Default: http://127.0.0.1:8770 (Configurable via AEGIS_API_URL)
// Never touches pre-existing port 127.0.0.1:8765.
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
        bottom: true
        right: true
    }

    margins {
        bottom: 24
        right: 24
    }

    property string apiUrl: Quickshell.env("AEGIS_API_URL") || "http://127.0.0.1:8770"
    property bool overlayVisible: true
    property bool clickThrough: false
    property real panelOpacity: 0.82
    property string activeMode: "compact" // "compact" | "expanded" | "full"
    property string activeLook: "JARVIS"
    property string privacyTier: "P0"
    property string waylandRegionMode: "FULL_PANEL_RECT"
    property string lastReply: "AEGIS L1-L6 Core online. Press Alt+Shift+C to toggle click-through."

    visible: overlayVisible
    implicitWidth: activeMode === "compact" ? 380 : (activeMode === "expanded" ? 440 : 540)
    implicitHeight: activeMode === "compact" ? 136 : (activeMode === "expanded" ? 460 : 640)

    // Real Wayland wl_surface.set_input_region mask:
    // When clickThrough=true, mask binds to 0x0 emptyClickThroughItem so pointer input reaches underlying window.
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
        command: ["curl", "-fsS", overlayWindow.apiUrl + "/api/aegis/overlay"]
        stdout: SplitParser {
            onRead: data => {
                try {
                    const parsed = JSON.parse(data);
                    if (parsed && parsed.ok && parsed.overlay) {
                        overlayWindow.overlayVisible = parsed.overlay.visible;
                        overlayWindow.clickThrough = parsed.overlay.clickThrough;
                        overlayWindow.panelOpacity = Math.max(0.3, Math.min(1.0, parsed.overlay.opacity / 100.0));
                        overlayWindow.activeMode = parsed.overlay.mode;
                        overlayWindow.waylandRegionMode = parsed.overlay.waylandInputRegionMode || (parsed.overlay.clickThrough ? "EMPTY_CLICK_THROUGH_REGION" : "FULL_PANEL_RECT");
                        overlayWindow.activeLook = parsed.companionName || "JARVIS";
                        overlayWindow.privacyTier = parsed.privacyTier || "P0";
                    }
                } catch (e) {}
            }
        }
    }

    Timer {
        interval: 1500
        running: true
        repeat: true
        triggeredOnStart: true
        onTriggered: statePoller.running = true
    }

    Rectangle {
        id: interactiveCard
        anchors.fill: parent
        radius: 12
        color: Qt.rgba(0.02, 0.07, 0.08, overlayWindow.panelOpacity)
        border.width: 1
        border.color: overlayWindow.clickThrough
            ? Qt.rgba(0.96, 0.62, 0.04, 0.65)
            : Qt.rgba(0.47, 1.0, 0.886, 0.45)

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
                    color: overlayWindow.clickThrough ? "#f59e0b" : "#78ffe2"
                }

                Text {
                    text: overlayWindow.activeLook + " · FLOATING OVERLAY (" + overlayWindow.privacyTier + ")"
                    color: "#ecfdf8"
                    font.pixelSize: 12
                    font.bold: true
                    font.family: "monospace"
                }

                Item { Layout.fillWidth: true }

                Text {
                    text: overlayWindow.clickThrough
                        ? "CLICK-THROUGH (" + overlayWindow.waylandRegionMode + ")"
                        : Math.round(overlayWindow.panelOpacity * 100) + "% GLASS"
                    color: overlayWindow.clickThrough ? "#fbbf24" : "#78ffe2"
                    font.pixelSize: 10
                    font.family: "monospace"
                }
            }

            Text {
                Layout.fillWidth: true
                text: overlayWindow.lastReply
                color: "#cbd5e1"
                font.pixelSize: 11
                font.family: "monospace"
                wrapMode: Text.WordWrap
                maximumLineCount: overlayWindow.activeMode === "compact" ? 2 : 12
            }
        }
    }
}
