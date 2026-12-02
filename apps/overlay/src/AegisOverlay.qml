pragma ComponentBehavior: Bound
import QtQuick
import QtQuick.Controls
import Quickshell
import Quickshell.Io
import Quickshell.Wayland
import Quickshell.Hyprland

// AEGIS floating Jarvis overlay — a native Wayland layer-shell surface that uses
// the JARVIS design tokens (JarvisTheme.qml mirrors jarvis-tokens.json) and the
// same design language as the full Jarvis/AEGIS frontend. NOT a generic monitor,
// NOT a second frontend, NOT a second AEGIS authority. No secrets in QML.
// Behaviour preserved: transparency, always-on-top, native input-region click-
// through, interactive mode, show/hide + click-through recovery hotkeys.
ShellRoot {
    id: root

    JarvisTheme { id: theme }

    SidekickPresence {
        id: sidekickPresence
        theme: theme
        monoFont: martian.name
    }

    HighlightLayer {
        id: highlightLayer
        theme: theme
        monoFont: martian.name
    }

    property bool overlayVisible: true
    property bool alwaysOnTop: true
    property bool clickThrough: false
    property bool interactive: true
    property real panelOpacity: 0.86
    property bool compact: Quickshell.env("AEGIS_OVERLAY_EXPANDED") !== "1"
    // loopback only; AEGIS authority on 8770. 8765 is never touched.
    property string apiBase: Quickshell.env("AEGIS_API_URL") || "http://127.0.0.1:8770"
    property string aegisStatus: "offline"          // healthy | degraded | offline; from /api/v1/health
    property string lastEvent: "startup"
    property string aiStatus: "not_configured"      // honest: cloud provider disabled; no mock
    property var navLabels: ["Home", "Chat", "Agents", "Research", "Learning", "Projects", "Engineering", "Diagnostics", "Settings"]

    FontLoader { id: doto; source: theme.fontDisplay }
    FontLoader { id: martian; source: theme.fontMono }

    Variants {
        model: Quickshell.screens
        PanelWindow {
            id: win
            property var modelData
            screen: modelData
            visible: root.overlayVisible
            color: "transparent"

            WlrLayershell.layer: root.alwaysOnTop ? WlrLayer.Overlay : WlrLayer.Top
            WlrLayershell.namespace: "aegis-jarvis-overlay"
            WlrLayershell.keyboardFocus: root.interactive ? WlrKeyboardFocus.OnDemand : WlrKeyboardFocus.None
            WlrLayershell.exclusiveZone: 0
            WlrLayershell.anchors.top: true
            WlrLayershell.anchors.right: true

            implicitWidth: root.compact ? 360 : 520
            implicitHeight: root.compact ? 212 : 520

            // Native Wayland input region: empty in click-through, panel rect in interactive.
            mask: root.clickThrough ? emptyRegion : interactiveRegion
            Region { id: emptyRegion; width: 0; height: 0 }
            Region { id: interactiveRegion; item: panel }

            Rectangle {
                id: panel
                anchors.fill: parent
                anchors.margins: 8
                color: Qt.rgba(0.02, 0.07, 0.08, root.compact ? root.panelOpacity : 0.97)
                border.color: root.clickThrough ? theme.warning : theme.lineHot
                border.width: 1
                radius: 0
                opacity: root.clickThrough ? 0.82 : 1.0

                // LED dot-grid background, matching the Jarvis panel surface.
                Rectangle {
                    anchors.fill: parent
                    color: "transparent"
                    Canvas {
                        anchors.fill: parent
                        onPaint: {
                            const ctx = getContext("2d");
                            ctx.clearRect(0, 0, width, height);
                            ctx.fillStyle = "rgba(80,210,190,0.10)";
                            for (let y = 4; y < height; y += 8)
                                for (let x = 4; x < width; x += 8)
                                    ctx.fillRect(x, y, 1, 1);
                        }
                    }
                }

                Column {
                    anchors.fill: parent
                    anchors.margins: theme.gut
                    spacing: theme.step

                    // ---- header: LED + JARVIS wordmark + status LEDs ----
                    Row {
                        width: parent.width
                        spacing: 8
                        Rectangle { width: 7; height: 7; color: root.aegisStatus === "healthy" ? theme.accent : theme.danger; anchors.verticalCenter: parent.verticalCenter }
                        Text { text: "JARVIS"; color: theme.ink; font.family: doto.name; font.pixelSize: 18; font.bold: true; anchors.verticalCenter: parent.verticalCenter }
                        Text { text: "AEGIS"; color: theme.accent; font.family: martian.name; font.pixelSize: 10; anchors.verticalCenter: parent.verticalCenter }
                        Text {
                            text: root.clickThrough ? "CLICK-THROUGH" : (root.interactive ? "INTERACTIVE" : "HIDDEN")
                            color: root.clickThrough ? theme.warning : theme.ink3
                            font.family: martian.name; font.pixelSize: 10
                            anchors.verticalCenter: parent.verticalCenter
                            width: 92
                            horizontalAlignment: Text.AlignRight
                        }
                    }

                    Rectangle { width: parent.width; height: 1; color: theme.line }

                    // ---- compact surface: Jarvis LED orb + ask bar + status ----
                    Row {
                        width: parent.width
                        spacing: theme.step
                        visible: root.compact

                        Rectangle {
                            width: 84; height: 76; color: "transparent"
                            Canvas {
                                id: orb
                                anchors.fill: parent
                                Timer { interval: 60; running: true; repeat: true; onTriggered: orb.requestPaint() }
                                onPaint: {
                                    const ctx = getContext("2d");
                                    ctx.clearRect(0, 0, width, height);
                                    const cx = width / 2, cy = height / 2, r = Math.min(width, height) * 0.36;
                                    const spin = Date.now() / 2600;
                                    ctx.fillStyle = "rgba(120,255,226,0.10)";
                                    for (let y = -8; y <= 8; y++) {
                                        const yy = y / 8;
                                        const rr = Math.sqrt(Math.max(0, 1 - yy * yy));
                                        for (let i = 0; i < 22; i++) {
                                            const a = (i / 22) * Math.PI * 2 + spin;
                                            const x = Math.cos(a) * rr;
                                            const z = Math.sin(a) * rr;
                                            if (z < -0.2) continue;
                                            const px = cx + x * r, py = cy + yy * r * 0.85;
                                            ctx.globalAlpha = 0.25 + Math.max(0, z) * 0.75;
                                            ctx.fillStyle = theme.accent;
                                            ctx.fillRect(px, py, 2, 2);
                                        }
                                    }
                                    ctx.globalAlpha = 1;
                                }
                            }
                        }

                        Column {
                            width: parent.width - 84 - theme.step
                            spacing: 6
                            Text { text: "Presence · " + root.aegisStatus; color: theme.ink2; font.family: martian.name; font.pixelSize: 11 }
                            Rectangle {
                                width: parent.width; height: 32; color: theme.bg; border.color: theme.lineHi; border.width: 1
                                visible: root.interactive
                                TextInput {
                                    id: ask
                                    anchors.fill: parent; anchors.margins: 6
                                    color: theme.ink; font.family: martian.name; font.pixelSize: 11
                                    selectByMouse: true
                                    onAccepted: {
                                        // No local model and no cloud provider is enabled. Do not fake a reply.
                                        root.lastEvent = "AI disabled: " + root.aiStatus;
                                        ask.text = "";
                                    }
                                    Text { anchors.fill: parent; visible: !parent.text; text: "Ask Jarvis…"; color: theme.ink3; font.family: martian.name; font.pixelSize: 11 }
                                }
                            }
                            Text { text: "Cloud AI: " + root.aiStatus + " · no local model"; color: theme.ink3; font.family: martian.name; font.pixelSize: 10 }
                        }
                    }

                    // ---- expanded surface: same Jarvis navigation + honest status tiles ----
                    Grid {
                        width: parent.width
                        visible: !root.compact
                        columns: 2
                        spacing: 8
                        Rectangle { width: 238; height: 30; color: theme.elevated; border.color: theme.line; border.width: 1
                            Text { anchors.centerIn: parent; text: "Home"; color: theme.ink2; font.family: martian.name; font.pixelSize: 11 }
                        }
                        Rectangle { width: 238; height: 30; color: theme.elevated; border.color: theme.line; border.width: 1
                            Text { anchors.centerIn: parent; text: "Chat"; color: theme.ink2; font.family: martian.name; font.pixelSize: 11 }
                        }
                        Rectangle { width: 238; height: 30; color: theme.elevated; border.color: theme.line; border.width: 1
                            Text { anchors.centerIn: parent; text: "Agents"; color: theme.ink2; font.family: martian.name; font.pixelSize: 11 }
                        }
                        Rectangle { width: 238; height: 30; color: theme.elevated; border.color: theme.line; border.width: 1
                            Text { anchors.centerIn: parent; text: "Research"; color: theme.ink2; font.family: martian.name; font.pixelSize: 11 }
                        }
                        Rectangle { width: 238; height: 30; color: theme.elevated; border.color: theme.line; border.width: 1
                            Text { anchors.centerIn: parent; text: "Learning"; color: theme.ink2; font.family: martian.name; font.pixelSize: 11 }
                        }
                        Rectangle { width: 238; height: 30; color: theme.elevated; border.color: theme.line; border.width: 1
                            Text { anchors.centerIn: parent; text: "Projects"; color: theme.ink2; font.family: martian.name; font.pixelSize: 11 }
                        }
                        Rectangle { width: 238; height: 30; color: theme.elevated; border.color: theme.line; border.width: 1
                            Text { anchors.centerIn: parent; text: "Engineering"; color: theme.ink2; font.family: martian.name; font.pixelSize: 11 }
                        }
                        Rectangle { width: 238; height: 30; color: theme.elevated; border.color: theme.line; border.width: 1
                            Text { anchors.centerIn: parent; text: "Diagnostics"; color: theme.ink2; font.family: martian.name; font.pixelSize: 11 }
                        }
                        Rectangle { width: 238; height: 30; color: theme.elevated; border.color: theme.line; border.width: 1
                            Text { anchors.centerIn: parent; text: "Settings"; color: theme.ink2; font.family: martian.name; font.pixelSize: 11 }
                        }
                    }
                    Text {
                        width: parent.width
                        visible: !root.compact
                        text: "Defined agents ≠ active workers. Cloud inference disabled until eligibility + authorization. Physical click-through: MANUAL_VERIFICATION_REQUIRED."
                        wrapMode: Text.WordWrap
                        color: theme.warning; font.family: martian.name; font.pixelSize: 10
                    }

                    Item { height: 1 } // keep layout stable
                    Row {
                        width: parent.width
                        spacing: 8
                        Rectangle { width: 6; height: 6; color: theme.accent; anchors.verticalCenter: parent.verticalCenter }
                        Text { text: root.lastEvent; color: theme.ink3; font.family: martian.name; font.pixelSize: 10; elide: Text.ElideRight; width: parent.width - 150 }
                        Button {
                            text: root.compact ? "Expand" : "Compact"
                            onClicked: root.compact = !root.compact
                            background: Rectangle { color: theme.elevated; border.color: theme.lineHi; border.width: 1 }
                            contentItem: Text { text: parent.text; color: theme.ink; font.family: martian.name; font.pixelSize: 10; horizontalAlignment: Text.AlignHCenter; verticalAlignment: Text.AlignVCenter }
                        }
                    }
                }
            }
        }
    }

    // ---- authoritative loopback health (public endpoint; no secrets, no prompts) ----
    Process {
        id: healthProc
        command: ["curl", "-fsS", "--max-time", "3", root.apiBase + "/api/v1/health"]
        stdout: SplitParser {
            onRead: data => {
                try {
                    const v = JSON.parse(data);
                    root.aegisStatus = v.ok ? "healthy" : "degraded";
                } catch (e) { root.aegisStatus = "degraded"; }
            }
        }
        onExited: function(code) { if (code !== 0) root.aegisStatus = "offline"; }
    }
    Timer { interval: 5000; running: true; repeat: true; onTriggered: healthProc.running = true; Component.onCompleted: healthProc.running = true }

    // Global shortcuts: recovery works in click-through; no raw hyprctl/uinput.
    GlobalShortcut { appid: "aegis-overlay"; name: "toggle-overlay"; onPressed: root.overlayVisible = !root.overlayVisible }
    GlobalShortcut { appid: "aegis-overlay"; name: "toggle-click-through"; onPressed: { root.clickThrough = !root.clickThrough; root.interactive = !root.clickThrough; } }
    GlobalShortcut { appid: "aegis-overlay"; name: "toggle-compact"; onPressed: root.compact = !root.compact }
    GlobalShortcut { appid: "aegis-overlay"; name: "hide-overlay"; onPressed: root.overlayVisible = false }
}
