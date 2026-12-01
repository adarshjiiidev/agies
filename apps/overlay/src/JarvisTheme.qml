import QtQuick

// JARVIS design tokens (native mirror of apps/desktop/ui/jarvis-tokens.json +
// jarvis-design.css). No QtWebEngine/WebView is installed on this host, so the
// overlay is a native QML surface; it shares the SAME token values and API
// contract with the full Jarvis/AEGIS frontend instead of embedding a second UI.
QtObject {
    readonly property string bg: "#051214"
    readonly property string panel: "#071a1c"
    readonly property string elevated: "#0a2326"
    readonly property string card: "#0c292c"
    readonly property string ink: "#e8fffa"
    readonly property string ink2: "#b4d8d1"
    readonly property string ink3: "#8ab8b0"
    readonly property string accent: "#78ffe2"
    readonly property string accentHi: "#a8ffed"
    readonly property string accentLo: "#5ce6c9"
    readonly property string accentInk: "#032722"
    readonly property string line: "#1d4a48"
    readonly property string lineHi: "#2f7c74"
    readonly property string lineHot: "#4fbfa9"
    readonly property string danger: "#ffb4a8"
    readonly property string warning: "#ffcf8b"

    readonly property string fontDisplay: "/home/adarshjii/Projects/agies/apps/desktop/ui/showcase/onboarding/fonts/doto.woff2"
    readonly property string fontMono: "/home/adarshjii/Projects/agies/apps/desktop/ui/showcase/onboarding/fonts/martian-mono.woff2"

    readonly property int gut: 16
    readonly property int step: 10
    readonly property int group: 22
    readonly property int fast: 120
    readonly property int open: 240
    readonly property real opacity: 0.78

    // Honest states shared with the frontend design system.
    readonly property var states: ["active", "inactive", "hover", "focus", "disabled", "loading", "error", "success", "approval-required", "not-configured", "simulated", "manual-verification-required"]
}
