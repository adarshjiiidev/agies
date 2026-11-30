import QtQuick
import QtQuick.Layouts
import Ryoku.PluginKit

Item {
    id: panel
    property var pluginApi: null
    property var service: null
    implicitWidth: 320
    implicitHeight: 220

    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 12
        spacing: 10

        Text {
            text: "AEGIS Unified Executive (" + (service ? service.activeLook : "JARVIS") + ")"
            font.pixelSize: 14
            font.bold: true
            color: "#e8fffa"
        }

        Text {
            text: "Mission: " + (service ? service.activeMission : "Idle")
            font.pixelSize: 12
            color: "#b4d8d1"
        }

        Text {
            text: "Pending L5 Approvals: " + (service ? service.pendingApprovals : 0) + " (Open dashboard to review)"
            font.pixelSize: 12
            color: "#fbbf24"
        }

        Text {
            text: "Note: Opening this bar panel never auto-approves L5 actions."
            font.pixelSize: 11
            color: "#8ab8b0"
        }
    }
}
