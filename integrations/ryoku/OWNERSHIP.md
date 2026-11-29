# Ryoku / Rashin / Prowl ownership matrix

Read current Ryoku (v1.1.0, installed; reference clone `sources/ryoku-reference` @ 0bf11741). Ryoku owns its shell, compositor, desktop state, and plugin lifecycle. AEGIS integrates via supported mechanisms (`ryoku plugin`, `ryoku wm`, `ryoku bar`, `ryoku bind`, systemd user services / detected service manager). AEGIS never writes protected system files, never replaces Ryoku services, never auto-disables installed Ryoku features.

## Compositor
- Hyprland (active provider here, `ryoku wm` provider=hyprland). Other Ryoku-supported compositors via `ryoku wm use`. Clean adapter boundary `integrations/ryoku`. Documented IPC only; no raw `hyprctl`/arbitrary IPC exposed to the model; explicit allowlisted actions; short-lived connections; screen capture/input injection separately permissioned. AEGIS authorization independent of compositor IPC permissions.

## Rashin (optional agent OS in Ryoku)
Decision per function. **Never disabled automatically.**
| Rashin function | Decision | Reason |
|---|---|---|
| Agent runtime / its own process lifecycle | Preserve separately / optional compatibility | don't create a duplicate agent; user chooses |
| Rashin dashboard | Preserve separately | own dashboard; not duplicated |
| Provider gateway role | Optional compatibility integration (delegate) | if present, route through AEGIS privacy policy; no duplicate gateway |
| Skill source | Optional compatibility (read-only import into AEGIS skill registry) | no silent mutation |
Default: Rashin remains intact; AEGIS does not require or disable it.

## Prowl (Ryoku model gateway + code index + skill source)
| Prowl function | Decision | Reason |
|---|---|---|
| Model gateway | Optional provider/gateway adapter **behind AEGIS privacy+approval** (`kind=gateway`, local_only_safe only if truly local) | no gateway secrets in frontend; no duplicate provider store |
| Code index | Optional delegate; AEGIS keeps its own project intelligence | no duplicate index authority; don't disable Prowl |
| Skill source | Optional read-only import | no silent mutation |
Default: Prowl remains intact; AEGIS does not require or disable it.

## AEGIS-provided
AEGIS provides its own central governance, memory, providers, PentAGI adapter, CLI, plugin. It does NOT duplicate Ryoku's shell or a second background daemon; one `aegis` service.
