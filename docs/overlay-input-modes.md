# Overlay Input Modes
Interactive: `WlrKeyboardFocus.OnDemand`, `mask=Region{item:panel}`. Click-through: `mask=Region{0,0}`, `keyboardFocus=None`, stays visible, no focus steal. **Recovery is a GLOBAL shortcut** (overlay can't receive mouse in click-through). NOT verified empirically here. Manual test `apps/overlay/tests/clickthrough-manual-test.md`.
