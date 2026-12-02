pragma ComponentBehavior: Bound
import QtQuick
import Quickshell
import Quickshell.Io
import Quickshell.Wayland

// Surface A: Lightweight native Wayland Sidekick Presence Orb.
// Driven solely by the authoritative PresenceManager state file
// (/tmp/opencode/aegis-presence-state.json). Click-through by default
// (empty Region mask, WlrKeyboardFocus.None) so it never steals focus.
Scope {
    id: spScope
    required property var theme
    required property string monoFont

    property string presence: "hidden"
    property bool presenceVisible: false
    property bool working: false
    property bool listening: false
    property bool speaking: false
    property real rmsLevel: 0.0
    property string targetMonitor: ""

    function applyJson(raw) {
        if (!raw || !raw.trim()) return;
        try {
            const d = JSON.parse(raw);
            spScope.presence = String(d.presence || "hidden");
            spScope.presenceVisible = Boolean(d.visible);
            spScope.working = Boolean(d.working);
            spScope.listening = Boolean(d.listening);
            spScope.speaking = Boolean(d.speaking);
            spScope.rmsLevel = Math.max(0.0, Math.min(1.0, Number(d.rms_level || 0.0)));
            spScope.targetMonitor = d.target_monitor ? String(d.target_monitor) : "";
        } catch (e) {
            // Keep last valid presence on partial write.
        }
    }

    function stateColor() {
        const p = spScope.presence;
        if (p === "error") return spScope.theme.danger;
        if (p === "listening") return "#38e8b0";
        if (p === "speaking") return "#59b8ff";
        if (p === "waiting_for_user") return spScope.theme.warning;
        if (spScope.working) return spScope.theme.accent;
        return spScope.theme.accent;
    }

    function stateLabel() {
        const p = spScope.presence;
        if (p === "listening") return "LISTENING";
        if (p === "transcribing") return "TRANSCRIBING";
        if (p === "thinking") return "THINKING";
        if (p === "tool_running") return "TOOL ACTIVE";
        if (p === "screen_analyzing") return "SCREEN VISION";
        if (p === "speaking") return "SPEAKING";
        if (p === "waiting_for_user") return "APPROVAL";
        if (p === "error") return "ERROR";
        if (p === "summoned") return "JARVIS READY";
        if (p === "idle") return "STANDBY";
        return "AEGIS";
    }

    FileView {
        id: presenceFile
        path: "/tmp/opencode/aegis-presence-state.json"
        watchChanges: true
        onFileChanged: presenceFile.reload()
        onLoaded: spScope.applyJson(presenceFile.text())
    }

    Variants {
        model: Quickshell.screens

        PanelWindow {
            id: spWin
            required property var modelData
            screen: modelData
            visible: spScope.presenceVisible
                && spScope.presence !== "hidden"
                && (spScope.targetMonitor === "" || spScope.targetMonitor === String(modelData.name || ""))

            WlrLayershell.layer: WlrLayer.Overlay
            WlrLayershell.namespace: "aegis-sidekick-presence"
            WlrLayershell.keyboardFocus: WlrKeyboardFocus.None
            WlrLayershell.exclusiveZone: 0
            WlrLayershell.anchors.top: true
            WlrLayershell.anchors.right: true

            implicitWidth: 204
            implicitHeight: 74
            color: "transparent"

            // Strictly click-through: empty input region never blocks apps underneath.
            mask: Region {
                width: 0
                height: 0
            }

            Rectangle {
                id: pill
                anchors.fill: parent
                anchors.topMargin: 14
                anchors.rightMargin: 14
                anchors.bottomMargin: 6
                anchors.leftMargin: 6
                radius: 27
                color: Qt.rgba(0.03, 0.07, 0.09, 0.88)
                border.color: spScope.stateColor()
                border.width: 1

                Row {
                    anchors.fill: parent
                    anchors.leftMargin: 10
                    anchors.rightMargin: 14
                    spacing: 10

                    Item {
                        width: 34
                        height: 34
                        anchors.verticalCenter: parent.verticalCenter

                        // Outer RMS / activity halo
                        Rectangle {
                            id: halo
                            anchors.centerIn: parent
                            width: 32 + Math.round(spScope.rmsLevel * 10)
                            height: width
                            radius: width / 2
                            color: "transparent"
                            border.color: spScope.stateColor()
                            border.width: 1
                            opacity: (spScope.listening || spScope.speaking || spScope.working) ? 0.85 : 0.40

                            SequentialAnimation on opacity {
                                running: spWin.visible && (spScope.working || spScope.listening || spScope.speaking)
                                loops: Animation.Infinite
                                NumberAnimation { to: 0.25; duration: 650; easing.type: Easing.InOutSine }
                                NumberAnimation { to: 0.90; duration: 650; easing.type: Easing.InOutSine }
                            }
                        }

                        // Inner Jarvis orb ring
                        Rectangle {
                            anchors.centerIn: parent
                            width: 22 + Math.round(spScope.rmsLevel * 6)
                            height: width
                            radius: width / 2
                            color: Qt.rgba(spScope.stateColor().r, spScope.stateColor().g, spScope.stateColor().b, 0.22)
                            border.color: spScope.stateColor()
                            border.width: 2
                        }

                        // Core orb dot
                        Rectangle {
                            anchors.centerIn: parent
                            width: 10
                            height: 10
                            radius: 5
                            color: spScope.stateColor()
                        }
                    }

                    Column {
                        anchors.verticalCenter: parent.verticalCenter
                        spacing: 2

                        Text {
                            text: "AEGIS"
                            color: spScope.theme.ink
                            font.family: spScope.monoFont
                            font.pixelSize: 11
                            font.bold: true
                        }

                        Text {
                            text: spScope.stateLabel()
                            color: spScope.stateColor()
                            font.family: spScope.monoFont
                            font.pixelSize: 9
                        }
                    }
                }
            }
        }
    }
}
