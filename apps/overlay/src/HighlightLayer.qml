pragma ComponentBehavior: Bound
import QtQuick
import Quickshell
import Quickshell.Io
import Quickshell.Wayland

// Surface B: Passive, click-through Native Screen Highlight Layer.
// Renders validated ScreenHighlight targets on the active monitor without
// stealing keyboard focus or intercepting mouse clicks.
Scope {
    id: hlScope
    required property var theme
    required property string monoFont

    property bool active: false
    property string mode: "clear"
    property string captureId: ""
    property var highlights: []
    property var targetMonitor: null

    FileView {
        id: stateFile
        path: "/tmp/opencode/aegis-overlay-state.json"
        watchChanges: true
        onFileChanged: reload()
        onLoaded: {
            try {
                const doc = JSON.parse(text());
                hlScope.active = Boolean(doc.active);
                hlScope.mode = String(doc.mode || "clear");
                hlScope.captureId = String(doc.capture_id || "");
                hlScope.targetMonitor = doc.monitor || null;
                const now = Date.now();
                const ttl = Number(doc.ttl_ms || 120000);
                const capAt = Number(doc.captured_at_ms || 0);
                if (capAt > 0 && now - capAt > ttl) {
                    hlScope.active = false;
                    hlScope.highlights = [];
                } else {
                    hlScope.highlights = Array.isArray(doc.highlights) ? doc.highlights : [];
                }
            } catch (e) {
                hlScope.active = false;
                hlScope.highlights = [];
            }
        }
    }

    Variants {
        model: Quickshell.screens
        PanelWindow {
            id: hlWin
            property var modelData
            screen: modelData
            visible: hlScope.active && hlScope.highlights.length > 0 && (!hlScope.targetMonitor || hlScope.targetMonitor.name === modelData.name)
            color: "transparent"

            anchors {
                top: true
                bottom: true
                left: true
                right: true
            }

            WlrLayershell.layer: WlrLayer.Overlay
            WlrLayershell.namespace: "aegis-highlight-layer"
            WlrLayershell.keyboardFocus: WlrKeyboardFocus.None
            WlrLayershell.exclusiveZone: -1

            // Passive drawing surface: empty input region so clicks pass through to underlying apps.
            mask: Region { width: 0; height: 0 }

            // Subtle border emphasis pulse only while highlights are visible.
            property real pulseAlpha: 0.92
            SequentialAnimation on pulseAlpha {
                running: hlWin.visible
                loops: Animation.Infinite
                NumberAnimation { from: 0.95; to: 0.55; duration: 900; easing.type: Easing.InOutSine }
                NumberAnimation { from: 0.55; to: 0.95; duration: 900; easing.type: Easing.InOutSine }
            }

            // Optional subtle dim backdrop in Focus mode.
            Rectangle {
                anchors.fill: parent
                visible: hlScope.mode === "focus"
                color: Qt.rgba(0.01, 0.03, 0.04, 0.28)
            }

            Repeater {
                model: hlScope.highlights
                Item {
                    id: boxItem
                    required property var modelData
                    required property int index

                    property real bx: Math.max(0, Number(modelData.logical_bbox ? modelData.logical_bbox.x : 0) - Number(hlWin.modelData.x || 0))
                    property real by: Math.max(0, Number(modelData.logical_bbox ? modelData.logical_bbox.y : 0) - Number(hlWin.modelData.y || 0))
                    property real bw: Math.max(12, Number(modelData.logical_bbox ? modelData.logical_bbox.w : 24))
                    property real bh: Math.max(12, Number(modelData.logical_bbox ? modelData.logical_bbox.h : 18))

                    property color accentColor: {
                        const t = String(modelData.region_type || "text");
                        if (t === "error") return hlScope.theme.danger;
                        if (t === "warning") return hlScope.theme.warning;
                        if (t === "heading" || t === "important_region") return hlScope.theme.accent;
                        return "#59b8ff";
                    }

                    x: bx - 4
                    y: by - 4
                    width: bw + 8
                    height: bh + 8

                    Rectangle {
                        anchors.fill: parent
                        radius: 6
                        color: Qt.rgba(boxItem.accentColor.r, boxItem.accentColor.g, boxItem.accentColor.b, 0.12)
                        border.color: boxItem.accentColor
                        border.width: 2
                        opacity: hlWin.pulseAlpha
                    }

                    // Target reticle ring on the top-left corner of the highlight
                    Rectangle {
                        width: 12
                        height: 12
                        radius: 6
                        x: -6
                        y: -6
                        color: Qt.rgba(0.02, 0.06, 0.08, 0.95)
                        border.color: boxItem.accentColor
                        border.width: 2
                        opacity: hlWin.pulseAlpha
                    }

                    // Contextual numbered badge clamped inside screen bounds.
                    Rectangle {
                        id: badge
                        y: (boxItem.y >= 26) ? -24 : (boxItem.height + 4)
                        x: Math.min(0, hlWin.width - boxItem.x - width - 8)
                        height: 20
                        width: Math.min(280, badgeText.implicitWidth + 16)
                        radius: 4
                        color: Qt.rgba(0.03, 0.08, 0.10, 0.94)
                        border.color: boxItem.accentColor
                        border.width: 1

                        Text {
                            id: badgeText
                            anchors.centerIn: parent
                            width: parent.width - 12
                            elide: Text.ElideRight
                            text: String(boxItem.modelData.label || ("#" + (boxItem.index + 1))) + (boxItem.modelData.evidence ? " — " + String(boxItem.modelData.evidence) : "")
                            color: hlScope.theme.ink
                            font.family: hlScope.monoFont
                            font.pixelSize: 10
                        }
                    }
                }
            }
        }
    }
}
