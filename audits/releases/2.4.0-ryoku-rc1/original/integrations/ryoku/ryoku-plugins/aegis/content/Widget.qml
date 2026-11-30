import QtQuick
import QtQuick.Layouts
import Ryoku.PluginKit

Item {
    id: widget
    property var pluginApi: null
    property var service: null
    implicitWidth: row.implicitWidth + 16
    implicitHeight: 28

    RowLayout {
        id: row
        anchors.centerIn: parent
        spacing: 8

        Text {
            text: service ? ("AEGIS · " + service.aegisStatus) : "AEGIS · READY"
            font.pixelSize: 12
            font.bold: true
            color: "#78ffe2"
        }

        Text {
            visible: service && service.pendingApprovals > 0
            text: service ? ("L5:" + service.pendingApprovals) : ""
            font.pixelSize: 11
            color: "#fbbf24"
        }

        Text {
            visible: service && service.captureActive
            text: "MIC/CAP"
            font.pixelSize: 10
            color: "#f87171"
        }
    }
}
