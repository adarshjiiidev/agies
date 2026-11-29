import QtQuick
import QtQuick.Controls
Window {
    width: 700; height: 500; visible: true; title: "AEGIS click-through test target"
    color: "#1f6feb"
    property int clicks: 0
    Rectangle { anchors.fill: parent; color: "#1f6feb"
        Column { anchors.centerIn: parent; spacing: 12
            Text { text: "UNDERNEATH WINDOW"; color: "white"; font.pixelSize: 24 }
            Rectangle { width: 200; height: 50; radius: 8; color: "#0a0e14"
                Text { anchors.centerIn: parent; text: "clicks: " + parent.parent.parent.clicks; color: "white" }
            }
            Button { text: "Click me (underneath)"; onClicked: parent.parent.parent.clicks++ }
            TextInput { width: 240; height: 30; color: "white"; text: "type here" }
            Rectangle { width: 240; height: 200; color: "#0a0e14"; ListView { anchors.fill: parent; model: 100; delegate: Text { color:"#9fb4d8"; text: "row " + index; height: 24 } } }
        }
    }
}
