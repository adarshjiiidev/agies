pragma ComponentBehavior: Bound
import QtQuick
import Quickshell
import Quickshell.Io
import Quickshell.Wayland

// Unified Native Wayland Full-Screen Live Layer (Surfaces A + B + C).
// One transparent PanelWindow per active monitor via Quickshell.screens.
// Passive & click-through by default (empty Region mask, WlrKeyboardFocus.None).
// Arms interactive input ONLY during explicit screen selection mode.
Scope {
    id: liveScope
    required property var theme
    required property string monoFont
    required property string displayFont

    // Authoritative state mirrored from PresenceManager (/tmp/opencode/aegis-presence-state.json)
    property string presence: "hidden"
    property bool presenceVisible: false
    property bool working: false
    property bool listening: false
    property bool speaking: false
    property bool waitingForApproval: false
    property bool fullscreenAppActive: false
    property real rmsLevel: 0.0
    property string targetMonitor: ""
    property string selectionMode: "passive"
    property string bubbleKind: ""
    property string bubbleText: ""
    property real cursorX: -1
    property real cursorY: -1
    property bool hasCursor: false

    // Authoritative visual/highlight state (/tmp/opencode/aegis-overlay-state.json)
    property bool overlayActive: false
    property string overlayMode: "clear"
    property var highlights: []
    property var visuals: []
    property real capturedAtMs: 0
    property real ttlMs: 120000
    property string stateMonitorName: ""

    property int animPhase: 0

    readonly property bool isSelecting: selectionMode === "selecting" || selectionMode === "drawing"
    readonly property bool shouldAnimate: presenceVisible && !fullscreenAppActive && (working || listening || speaking || isSelecting || overlayActive)

    Timer {
        id: animTimer
        interval: 120
        repeat: true
        running: liveScope.shouldAnimate
        onTriggered: {
            liveScope.animPhase = (liveScope.animPhase + 1) % 64;
            if (liveScope.overlayActive && liveScope.capturedAtMs > 0 && (Date.now() - liveScope.capturedAtMs) > liveScope.ttlMs) {
                liveScope.overlayActive = false;
                liveScope.highlights = [];
                liveScope.visuals = [];
            }
        }
    }

    function applyPresenceJson(raw) {
        if (!raw || !raw.trim()) return;
        try {
            const d = JSON.parse(raw);
            liveScope.presence = String(d.presence || "hidden");
            liveScope.presenceVisible = Boolean(d.visible);
            liveScope.working = Boolean(d.working);
            liveScope.listening = Boolean(d.listening);
            liveScope.speaking = Boolean(d.speaking);
            liveScope.waitingForApproval = Boolean(d.waiting_for_approval);
            liveScope.fullscreenAppActive = Boolean(d.fullscreen_app_active);
            liveScope.rmsLevel = Math.max(0.0, Math.min(1.0, Number(d.rms_level || 0.0)));
            liveScope.targetMonitor = d.target_monitor ? String(d.target_monitor) : "";
            liveScope.selectionMode = String(d.selection_mode || "passive");
            liveScope.bubbleKind = d.bubble_kind ? String(d.bubble_kind) : "";
            liveScope.bubbleText = d.bubble_text ? String(d.bubble_text) : "";
            if (d.cursor_x !== null && d.cursor_x !== undefined && d.cursor_y !== null && d.cursor_y !== undefined) {
                liveScope.cursorX = Number(d.cursor_x);
                liveScope.cursorY = Number(d.cursor_y);
                liveScope.hasCursor = true;
            } else {
                liveScope.hasCursor = false;
            }
        } catch (e) {}
    }

    function applyOverlayJson(raw) {
        if (!raw || !raw.trim()) return;
        try {
            const d = JSON.parse(raw);
            const now = Date.now();
            const cap = Number(d.captured_at_ms || 0);
            const ttl = Number(d.ttl_ms || 120000);
            liveScope.capturedAtMs = cap;
            liveScope.ttlMs = ttl;
            liveScope.overlayMode = String(d.mode || "clear");
            liveScope.stateMonitorName = (d.monitor && d.monitor.name) ? String(d.monitor.name) : "";
            const fresh = (cap === 0) || ((now - cap) <= ttl);
            liveScope.overlayActive = Boolean(d.active) && fresh;
            liveScope.highlights = (liveScope.overlayActive && Array.isArray(d.highlights)) ? d.highlights : [];
            liveScope.visuals = (liveScope.overlayActive && Array.isArray(d.visuals)) ? d.visuals : [];
        } catch (e) {}
    }

    function stateColor() {
        const p = liveScope.presence;
        if (p === "error") return liveScope.theme.danger;
        if (p === "listening") return "#38e8b0";
        if (p === "speaking") return "#59b8ff";
        if (p === "waiting_for_user" || p === "awaiting_screen_input") return liveScope.theme.warning;
        return liveScope.theme.accent;
    }

    function statusTitle() {
        const p = liveScope.presence;
        if (p === "screen_selecting" || p === "drawing") return "CIRCLE REGION (ESC TO CANCEL)";
        if (p === "screen_capturing") return "CAPTURING REGION...";
        if (p === "screen_analyzing" || p === "screen_explaining") return "ANALYZING SCREEN...";
        if (p === "listening") return "LISTENING";
        if (p === "transcribing") return "TRANSCRIBING...";
        if (p === "thinking") return "THINKING...";
        if (p === "tool_running") return "RUNNING TOOL...";
        if (p === "speaking") return "SPEAKING";
        if (p === "waiting_for_user" || p === "awaiting_screen_input") return "APPROVAL NEEDED";
        if (p === "paused") return "PAUSED (FULLSCREEN)";
        if (p === "error") return "ERROR";
        return "";
    }

    FileView {
        id: presenceFile
        path: "/tmp/opencode/aegis-presence-state.json"
        watchChanges: true
        onFileChanged: presenceFile.reload()
        onLoaded: liveScope.applyPresenceJson(presenceFile.text())
    }

    FileView {
        id: overlayFile
        path: "/tmp/opencode/aegis-overlay-state.json"
        watchChanges: true
        onFileChanged: overlayFile.reload()
        onLoaded: liveScope.applyOverlayJson(overlayFile.text())
    }

    Process {
        id: ctlProc
        running: false
    }

    function runCtl(cmd) {
        ctlProc.command = ["/home/adarshjii/.local/bin/aegis-native-companion", "--ctl", cmd];
        ctlProc.running = true;
    }

    Variants {
        model: Quickshell.screens

        PanelWindow {
            id: liveWin
            required property var modelData
            screen: modelData

            readonly property string monName: String(modelData.name || "")
            readonly property real monX: Number(modelData.x || 0)
            readonly property real monY: Number(modelData.y || 0)
            readonly property bool showOnThisMonitor: (liveScope.targetMonitor === "" || liveScope.targetMonitor === monName)
            readonly property bool highlightsForThisMonitor: liveScope.overlayActive && (liveScope.stateMonitorName === "" || liveScope.stateMonitorName === monName)

            visible: (liveScope.presenceVisible && liveScope.presence !== "hidden" && showOnThisMonitor)
                || highlightsForThisMonitor
                || liveScope.isSelecting

            WlrLayershell.layer: WlrLayer.Overlay
            WlrLayershell.namespace: "aegis-live-layer"
            WlrLayershell.keyboardFocus: liveScope.isSelecting ? WlrKeyboardFocus.OnDemand : WlrKeyboardFocus.None
            WlrLayershell.exclusiveZone: 0
            WlrLayershell.anchors.top: true
            WlrLayershell.anchors.bottom: true
            WlrLayershell.anchors.left: true
            WlrLayershell.anchors.right: true
            color: "transparent"

            Region { id: emptyRegion; width: 0; height: 0 }
            Region { id: fullRegion; item: rootStage }
            mask: liveScope.isSelecting ? fullRegion : emptyRegion

            Item {
                id: rootStage
                anchors.fill: parent
                focus: liveScope.isSelecting

                Keys.onEscapePressed: {
                    if (liveScope.isSelecting) {
                        strokeCanvas.clearStrokes();
                        liveScope.runCtl("screen-cancel");
                    }
                }

                // 1. Optional focus spotlight dim backdrop
                Rectangle {
                    anchors.fill: parent
                    visible: liveWin.highlightsForThisMonitor && liveScope.overlayMode === "focus"
                    color: Qt.rgba(0.01, 0.03, 0.04, 0.30)
                }

                // Selection dim tint when user is asked to circle a region
                Rectangle {
                    anchors.fill: parent
                    visible: liveScope.isSelecting
                    color: Qt.rgba(0.01, 0.05, 0.06, 0.16)
                }

                // 2. Highlight targets (OCR / screen-intel regions)
                Repeater {
                    model: liveWin.highlightsForThisMonitor ? liveScope.highlights : []
                    Item {
                        id: hlBox
                        required property var modelData
                        required property int index

                        property real bx: Math.max(0, Number(modelData.logical_bbox ? modelData.logical_bbox.x : 0) - liveWin.monX)
                        property real by: Math.max(0, Number(modelData.logical_bbox ? modelData.logical_bbox.y : 0) - liveWin.monY)
                        property real bw: Math.max(14, Number(modelData.logical_bbox ? modelData.logical_bbox.w : 24))
                        property real bh: Math.max(14, Number(modelData.logical_bbox ? modelData.logical_bbox.h : 18))

                        property color accentColor: {
                            const t = String(modelData.region_type || "text");
                            if (t === "error") return liveScope.theme.danger;
                            if (t === "warning") return liveScope.theme.warning;
                            if (t === "heading" || t === "important_region") return liveScope.theme.accent;
                            return "#59b8ff";
                        }

                        x: bx - 4
                        y: by - 4
                        width: bw + 8
                        height: bh + 8

                        Rectangle {
                            anchors.fill: parent
                            radius: 6
                            color: Qt.rgba(hlBox.accentColor.r, hlBox.accentColor.g, hlBox.accentColor.b, 0.12)
                            border.color: hlBox.accentColor
                            border.width: 2
                        }

                        // Target reticle ring
                        Rectangle {
                            width: 12; height: 12; radius: 6
                            x: -6; y: -6
                            color: Qt.rgba(0.02, 0.06, 0.08, 0.95)
                            border.color: hlBox.accentColor
                            border.width: 2
                        }

                        // Numbered callout badge clamped inside monitor bounds
                        Rectangle {
                            y: (hlBox.y >= 28) ? -24 : (hlBox.height + 4)
                            x: Math.min(0, liveWin.width - hlBox.x - width - 8)
                            height: 20
                            width: Math.min(300, hlBadgeText.implicitWidth + 16)
                            radius: 4
                            color: Qt.rgba(0.03, 0.08, 0.10, 0.94)
                            border.color: hlBox.accentColor
                            border.width: 1

                            Text {
                                id: hlBadgeText
                                anchors.centerIn: parent
                                width: parent.width - 12
                                elide: Text.ElideRight
                                text: "#" + (hlBox.index + 1) + " " + String(hlBox.modelData.label || "") + (hlBox.modelData.evidence ? " — " + String(hlBox.modelData.evidence) : "")
                                color: liveScope.theme.ink
                                font.family: liveScope.monoFont
                                font.pixelSize: 10
                            }
                        }
                    }
                }

                // 3. Structured Visual Elements (circles, frames, points, underlines, numbered markers, cards)
                Repeater {
                    model: liveWin.highlightsForThisMonitor ? liveScope.visuals : []
                    Item {
                        id: visItem
                        required property var modelData
                        required property int index

                        property string vKind: String(modelData.kind || "frame")
                        property real vx: Math.max(0, Number(modelData.logical_bbox ? modelData.logical_bbox.x : 40) - liveWin.monX)
                        property real vy: Math.max(0, Number(modelData.logical_bbox ? modelData.logical_bbox.y : 40) - liveWin.monY)
                        property real vw: Math.max(16, Number(modelData.logical_bbox ? modelData.logical_bbox.w : 32))
                        property real vh: Math.max(16, Number(modelData.logical_bbox ? modelData.logical_bbox.h : 24))
                        property color vColor: modelData.color ? String(modelData.color) : liveScope.theme.accent

                        x: vx
                        y: vy
                        width: vw
                        height: vh
                        visible: String(modelData.monitor || liveWin.monName) === liveWin.monName

                        Rectangle {
                            anchors.fill: parent
                            visible: visItem.vKind === "circle" || visItem.vKind === "ring" || visItem.vKind === "point"
                            radius: Math.min(width, height) / 2
                            color: Qt.rgba(visItem.vColor.r, visItem.vColor.g, visItem.vColor.b, 0.10)
                            border.color: visItem.vColor
                            border.width: 2
                        }

                        Rectangle {
                            anchors.fill: parent
                            visible: visItem.vKind === "frame" || visItem.vKind === "rect" || visItem.vKind === "highlight"
                            radius: 6
                            color: Qt.rgba(visItem.vColor.r, visItem.vColor.g, visItem.vColor.b, 0.11)
                            border.color: visItem.vColor
                            border.width: 2
                        }

                        Rectangle {
                            anchors.left: parent.left
                            anchors.right: parent.right
                            anchors.bottom: parent.bottom
                            height: 3
                            visible: visItem.vKind === "underline"
                            color: visItem.vColor
                        }

                        Rectangle {
                            visible: visItem.modelData.label && String(visItem.modelData.label).length > 0
                            y: -22
                            height: 18
                            width: Math.min(260, visLabel.implicitWidth + 12)
                            radius: 4
                            color: Qt.rgba(0.03, 0.08, 0.10, 0.92)
                            border.color: visItem.vColor
                            border.width: 1
                            Text {
                                id: visLabel
                                anchors.centerIn: parent
                                text: String(visItem.modelData.label || "")
                                color: liveScope.theme.ink
                                font.family: liveScope.monoFont
                                font.pixelSize: 10
                            }
                        }
                    }
                }

                // 4. Live Freehand Selection Stroke Canvas (only active when selecting)
                Canvas {
                    id: strokeCanvas
                    anchors.fill: parent
                    visible: liveScope.isSelecting
                    property var points: []

                    function clearStrokes() {
                        points = [];
                        requestPaint();
                    }

                    onPaint: {
                        const ctx = getContext("2d");
                        ctx.clearRect(0, 0, width, height);
                        if (points.length < 2) return;
                        ctx.lineCap = "round";
                        ctx.lineJoin = "round";
                        ctx.strokeStyle = "#78ffe2";
                        ctx.lineWidth = 3.5;
                        ctx.beginPath();
                        ctx.moveTo(points[0].x, points[0].y);
                        for (let i = 1; i < points.length; i++) {
                            ctx.lineTo(points[i].x, points[i].y);
                        }
                        ctx.stroke();
                    }
                }

                MouseArea {
                    anchors.fill: parent
                    enabled: liveScope.isSelecting
                    acceptedButtons: Qt.LeftButton | Qt.RightButton
                    onPressed: (mouse) => {
                        if (mouse.button === Qt.RightButton) {
                            strokeCanvas.clearStrokes();
                            liveScope.runCtl("screen-cancel");
                            return;
                        }
                        strokeCanvas.points = [{ x: mouse.x, y: mouse.y, t: Date.now() }];
                        strokeCanvas.requestPaint();
                    }
                    onPositionChanged: (mouse) => {
                        if (!(mouse.buttons & Qt.LeftButton) || strokeCanvas.points.length >= 600) return;
                        const last = strokeCanvas.points[strokeCanvas.points.length - 1];
                        const dx = mouse.x - last.x;
                        const dy = mouse.y - last.y;
                        if ((dx * dx + dy * dy) >= 4) {
                            strokeCanvas.points.push({ x: mouse.x, y: mouse.y, t: Date.now() });
                            strokeCanvas.requestPaint();
                        }
                    }
                    onReleased: (mouse) => {
                        if (mouse.button !== Qt.LeftButton) return;
                        const globalPts = strokeCanvas.points.map((p) => ({
                            x: p.x + liveWin.monX,
                            y: p.y + liveWin.monY,
                            t: p.t,
                        }));
                        const payload = JSON.stringify({ monitor: liveWin.monName, points: globalPts, query: "" });
                        strokeCanvas.clearStrokes();
                        submitProc.command = [
                            "python3", "-c",
                            "import os, sys; os.makedirs('/tmp/opencode', exist_ok=True); open('/tmp/opencode/aegis-selection-points.json','w').write(sys.argv[1]); os.chmod('/tmp/opencode/aegis-selection-points.json', 0o600)",
                            payload
                        ];
                        submitProc.running = true;
                    }
                }

                Process {
                    id: submitProc
                    running: false
                    onExited: liveScope.runCtl("screen-submit")
                }

                // 5. Animated Dither Sidekick Character (with smooth cursor & highlight avoidance)
                Item {
                    id: sidekickItem
                    visible: liveScope.presenceVisible && liveScope.presence !== "hidden" && liveWin.showOnThisMonitor && !liveScope.fullscreenAppActive

                    readonly property real homeX: liveWin.width - 108
                    readonly property real homeY: 64
                    readonly property real localCursorX: liveScope.cursorX - liveWin.monX
                    readonly property real localCursorY: liveScope.cursorY - liveWin.monY
                    readonly property bool cursorNearHome: liveScope.hasCursor
                        && localCursorX >= 0 && localCursorX <= liveWin.width
                        && localCursorY >= 0 && localCursorY <= liveWin.height
                        && Math.hypot(localCursorX - (homeX + 32), localCursorY - (homeY + 32)) < 140
                        && !liveScope.isSelecting

                    x: cursorNearHome ? 44 : homeX
                    y: homeY
                    width: 64
                    height: 64

                    Behavior on x { SmoothedAnimation { velocity: 650 } }
                    Behavior on y { SmoothedAnimation { velocity: 650 } }

                    // 4x4 Bayer matrix LED Dither Character (adapted from upstream 12-sidekick.js)
                    Canvas {
                        id: ditherCanvas
                        anchors.fill: parent
                        property int tick: liveScope.animPhase
                        property string pState: liveScope.presence
                        property real rms: liveScope.rmsLevel

                        onTickChanged: requestPaint()
                        onPStateChanged: requestPaint()
                        onRmsChanged: requestPaint()

                        onPaint: {
                            const ctx = getContext("2d");
                            ctx.clearRect(0, 0, width, height);
                            const bayer4 = [
                                [ 0,  8,  2, 10],
                                [12,  4, 14,  6],
                                [ 3, 11,  1,  9],
                                [15,  7, 13,  5],
                            ];
                            const cell = 4;
                            const cols = 16;
                            const rows = 16;
                            const cx = 7.5;
                            const cy = 7.5;
                            const pulse = (liveScope.working || liveScope.listening || liveScope.speaking)
                                ? (0.88 + 0.12 * Math.sin(tick * 0.45) + rms * 0.25)
                                : 1.0;
                            const radius = 5.8 * Math.min(1.18, pulse);
                            const mainCol = liveScope.stateColor();

                            for (let r = 0; r < rows; r++) {
                                for (let c = 0; c < cols; c++) {
                                    const dx = c - cx;
                                    const dy = r - cy;
                                    const dist = Math.hypot(dx, dy);
                                    if (dist > radius + 1.2) continue;

                                    // Solid expressive eyes
                                    const isEye = (r === 6 || r === 7) && (c === 5 || c === 10);
                                    if (isEye && liveScope.presence !== "paused") {
                                        ctx.fillStyle = "#e6fffa";
                                        ctx.fillRect(c * cell, r * cell, cell - 1, cell - 1);
                                        continue;
                                    }

                                    const norm = Math.max(0, 1.0 - dist / (radius + 1.1));
                                    const thresh = bayer4[r & 3][c & 3] / 16.0;
                                    if (norm > thresh * 0.85) {
                                        ctx.fillStyle = mainCol;
                                        ctx.globalAlpha = norm > 0.65 ? 0.95 : 0.65;
                                        ctx.fillRect(c * cell, r * cell, cell - 1, cell - 1);
                                    }
                                }
                            }
                            ctx.globalAlpha = 1.0;
                        }
                    }
                }

                // 6. Contextual Speech / Thought / Status Bubble beside Sidekick
                Rectangle {
                    id: bubbleRect
                    readonly property string displayMsg: liveScope.bubbleText.length > 0 ? liveScope.bubbleText : liveScope.statusTitle()
                    visible: sidekickItem.visible && displayMsg.length > 0
                    width: Math.min(340, bubbleLbl.implicitWidth + 24)
                    height: bubbleLbl.implicitHeight + 16
                    x: (sidekickItem.x > liveWin.width * 0.5)
                        ? Math.max(16, sidekickItem.x - width - 12)
                        : Math.min(liveWin.width - width - 16, sidekickItem.x + sidekickItem.width + 12)
                    y: sidekickItem.y + 8
                    radius: 8
                    color: Qt.rgba(0.02, 0.07, 0.08, 0.94)
                    border.color: liveScope.stateColor()
                    border.width: 1

                    Text {
                        id: bubbleLbl
                        anchors.centerIn: parent
                        width: Math.min(316, implicitWidth)
                        wrapMode: Text.WordWrap
                        text: bubbleRect.displayMsg
                        color: liveScope.theme.ink
                        font.family: liveScope.monoFont
                        font.pixelSize: 11
                    }
                }
            }
        }
    }
}
