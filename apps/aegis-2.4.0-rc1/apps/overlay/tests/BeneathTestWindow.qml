// ============================================================================
// AEGIS Native Wayland Click-Through Verification Target Window
// File: apps/overlay/tests/BeneathTestWindow.qml
// Purpose: Underlying QtQuick window positioned directly beneath AegisOverlay.qml
//          to empirically verify that pointer clicks reach the underlying app
//          when AegisOverlay.qml is in clickThrough=true mode.
// ============================================================================
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    id: beneathWin
    visible: true
    width: 460
    height: 260
    title: "AEGIS BeneathTestWindow — Click-Through Empirical Probe"
    color: "#051214"

    property int clickCounter: 0
    property string lastClickTimestamp: "never"

    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 20
        spacing: 14

        Text {
            text: "UNDERLYING WINDOW CLICK-THROUGH TARGET"
            color: "#78ffe2"
            font.pixelSize: 14
            font.bold: true
            font.family: "monospace"
        }

        Text {
            Layout.fillWidth: true
            text: "Position AegisOverlay.qml directly over the button below, enable Click-Through (Alt+Shift+C or `aegis overlay click-through`), and click through the transparent overlay."
            color: "#ecfdf8"
            font.pixelSize: 11
            wrapMode: Text.WordWrap
        }

        Button {
            id: probeButton
            Layout.fillWidth: true
            Layout.preferredHeight: 54
            text: "CLICK THROUGH OVERLAY HERE (Count: " + beneathWin.clickCounter + ")"
            onClicked: {
                beneathWin.clickCounter += 1;
                beneathWin.lastClickTimestamp = new Date().toISOString();
                console.log("[AEGIS_BENEATH_PROBE_PASS] clickCounter=" + beneathWin.clickCounter + " timestamp=" + beneathWin.lastClickTimestamp);
            }
        }

        Text {
            text: "Last Underlying Click Received: " + beneathWin.lastClickTimestamp
            color: beneathWin.clickCounter > 0 ? "#10b981" : "#f59e0b"
            font.pixelSize: 11
            font.family: "monospace"
        }
    }
}
