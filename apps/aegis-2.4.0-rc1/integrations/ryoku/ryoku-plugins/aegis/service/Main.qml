import QtQuick
import Quickshell
import Quickshell.Io
import Ryoku.PluginKit

QtObject {
    id: root
    property var pluginApi: null

    property string aegisStatus: "READY"
    property string activeMission: "Idle · Local-First P0"
    property int pendingApprovals: 0
    property bool captureActive: false
    property string activeLook: "JARVIS"
    property string rashinMode: pluginApi && pluginApi.pluginSettings && pluginApi.pluginSettings.rashinMode
        ? pluginApi.pluginSettings.rashinMode
        : "adapter"

    function emergencyStop() {
        stopProc.running = true
    }

    function openDashboard() {
        openProc.running = true
    }

    property Process statusProc: Process {
        command: ["curl", "-fsS", "http://127.0.0.1:8770/api/aegis/ryoku/bar-status"]
        stdout: SplitParser {
            onRead: data => {
                try {
                    const parsed = JSON.parse(data)
                    root.aegisStatus = parsed.status || "READY"
                    root.activeMission = parsed.currentMission || "Idle"
                    root.pendingApprovals = parsed.pendingApprovals || 0
                    root.captureActive = !!parsed.captureActive
                    root.activeLook = parsed.activeLook || "JARVIS"
                } catch (e) {
                    root.aegisStatus = "DEGRADED"
                }
            }
        }
    }

    property Process stopProc: Process {
        command: ["curl", "-fsS", "-X", "POST", "http://127.0.0.1:8770/api/aegis/desktop/emergency-stop"]
    }

    property Process openProc: Process {
        command: ["xdg-open", "http://127.0.0.1:8770"]
    }
}
