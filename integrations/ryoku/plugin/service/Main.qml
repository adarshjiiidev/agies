pragma ComponentBehavior: Bound
import QtQuick

// AEGIS Ryoku plugin. Small. Displays live AEGIS state + invokes authorized AEGIS
// interfaces only. NOT a second agent runtime. No raw hyprctl/compositor/IPC. No secrets.
// AEGIS API is loopback; this plugin only READS public health + asks the user to open AEGIS.
Item {
    id: svc
    property var pluginApi
    readonly property var settings: pluginApi ? pluginApi.pluginSettings : null

    readonly property string apiBase: (settings && settings.apiBase) ? settings.apiBase : "http://127.0.0.1:8765"
    property string status: "unknown"      // healthy | degraded | unconfigured | unavailable | unknown
    property string version: ""
    property string detail: "AEGIS not contacted yet"

    function refresh() {
        var xhr = new XMLHttpRequest();
        xhr.open("GET", apiBase + "/api/v1/health");
        xhr.timeout = 4000;
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== XMLHttpRequest.DONE) return;
            if (xhr.status === 200) {
                try {
                    var j = JSON.parse(xhr.responseText);
                    svc.status = j.status || "healthy";
                    svc.version = j.version || "";
                    svc.detail = "AEGIS healthy";
                } catch (e) { svc.status = "degraded"; svc.detail = "bad health payload"; }
            } else { svc.status = "unavailable"; svc.detail = "AEGIS not running (start: aegis start)"; }
        };
        xhr.ontimeout = function () { svc.status = "unavailable"; svc.detail = "timeout"; };
        xhr.onerror = function () { svc.status = "unavailable"; svc.detail = "AEGIS not running (start: aegis start)"; };
        xhr.send();
    }

    // invoked by panel; only opens the AEGIS UI in the user's browser via the host if present
    function openAegis() { /* host-mediated; no shell. URL surfaced in panel for the user. */ }

    Timer { interval: 5000; running: true; repeat: true; onTriggered: svc.refresh() }
    Component.onCompleted: svc.refresh()
}
