# InnerSpace: Design

Status: approved 2026-12-31. Date: 2026-12-31. Source: `docs/spec/InnerSpace-VR-Spec.md` (requirement and AC numbers below refer to it) and `docs/plan/brief.md`.

## Problem Statement

A person who wants a few quiet minutes in a headset has to install an app, make an account, or accept something busier than they wanted. InnerSpace is a web page that opens a calm 3D world for a set time, seated, and keeps nothing about the person. The hard part is doing this in a browser on a Quest 2, a headset near the end of its support, without motion or stutter that makes someone uncomfortable.

## Goals

1. A person opens a URL on a Quest 2, picks a world, and completes a timed session using only the headset and controllers.
2. The same worlds and session rules run in a desktop or mobile preview.
3. Pause, mute and end are always within reach, in both modes.
4. Session rules can be tested without a browser, a headset or a real clock.
5. Moving to another 3D tool later would keep the session rules, the settings and the world descriptions.

## Non-Goals

- Everything in the spec's out-of-scope list: native packages, accounts, backend, telemetry, AI therapy, multiplayer, medical features.
- Choosing or preparing for a specific native engine. Goal 5 is a boundary in the code, not a port.
- Hand tracking, walking or teleporting.
- The Sanctuary world.

## Proposed Solution

### Shape

```
Lobby (HTML) ──start──> Session core (plain TypeScript) <──intents── In-world panel / page controls
                              │ state, elapsed time
              ┌───────────────┼────────────────┐
         Scene host        Audio engine     Time display
        (React Three        (Web Audio)
         Fiber canvas)
              │
     World from the registry ── same component for VR and preview
```

Imports point one way: `app` to `components`, `scenes` and `xr`, then to `lib`. The session core, settings and world metadata live in `lib` and import neither React nor Three.js.

### The four seams

`plan-project` asks a React design to settle four seams. Two are different here because there is no server.

| Seam | Decision |
|---|---|
| Server and client boundary | None. A static single-page app; every file is public |
| Data access | One settings module owns local storage: read, validate, fall back to defaults, write, reset. Nothing else touches storage |
| Presentation logic | Plain functions in `lib`: labels for remaining time, which start options to offer, which status message to show |
| Design-system primitives | A small set of HTML controls for the lobby, and a separate small set of in-world controls. They share tokens and words, not components, because HTML is not visible in an immersive session |

### Session core

```ts
type SessionPhase = 'ready' | 'active' | 'paused' | 'finished' | 'exited'
type SessionMode = 'vr' | 'preview'
type PauseReason = 'user' | 'interrupted'

interface SessionState {
  phase: SessionPhase
  mode: SessionMode | null
  worldId: WorldId
  durationMs: number
  elapsedMs: number
  pauseReason: PauseReason | null
}

type SessionEvent =
  | { type: 'started'; mode: SessionMode; at: number }
  | { type: 'ticked'; at: number }
  | { type: 'paused'; reason: PauseReason; at: number }
  | { type: 'resumed'; at: number }
  | { type: 'ended'; at: number }

function reduceSession(state: SessionState, event: SessionEvent): SessionState
function segmentOf(state: SessionState): 'arriving' | 'steady' | 'settling'
```

- `at` comes from an injected monotonic clock. Elapsed time adds up active stretches only.
- `started` is sent after the headset session actually exists, never when the button is pressed. A second `started` is ignored.
- An interruption pauses with reason `interrupted`. The session does not resume by itself; the person chooses.
- `finished` is reachable only by using up the full duration. Ending early always gives `exited`.
- React hears about phase changes and whole seconds. Scenes read elapsed time from a ref in the frame loop.

### Worlds

```ts
interface WorldMeta { id: WorldId; name: string; intention: string; previewImage: string }

interface WorldProps {
  motion: 'still' | 'gentle'
  readTime: () => { sceneSeconds: number; settle: number }
}
```

- Each folder under `scenes` supplies its own `WorldMeta` and a lazily loaded component, and the registry finds the folders automatically. Adding a world is one folder and no edit to a shared file, so two worlds can be built at once.
- `sceneSeconds` stops when the session pauses and stays at an authored value in Still. `settle` runs from 0 to 1 across the opening and closing transitions.
- A world may not move the camera, the origin or the floor.

| World | How it is built | Cost risk on Quest 2 |
|---|---|---|
| The Cosmos (first) | Instanced or point stars at several depths, one large lit form ahead, a few soft cloud layers | Overlapping transparent clouds |
| The Abstract | A few large smooth forms, slow vertex movement, a fixed floor | Per-pixel lighting on large surfaces |
| The Happy Path | Low-polygon hills, a path as geometry, instanced plants, fog | Plant count and overdraw |

The Cosmos goes first because it needs the least geometry and still proves depth, scale and transitions.

### VR entry and exit

- Support is checked at run time with `navigator.xr`. Enter VR and Start Preview are separate buttons, and Preview always works.
- The browser's own "enter VR" offer is turned off. React Three XR offers it by default, and it would let someone skip the comfort notice.
- The built-in headset emulator is limited to development. By default it starts on `localhost` when WebXR is missing, which would make an unsupported browser look supported.
- A session can end from our button, the system menu or the browser. All three go through one session-end handler that stops audio and returns to a usable page.
- When the headset reports the session hidden or blurred, the session pauses and audio stops.

### In-world panel

A small panel sits low and to one side, fixed in the world and not attached to the head. It holds Pause or Resume, Mute, Volume, Motion, End, and the remaining time. It opens from a controller button and from a quiet marker that is always visible, so nobody has to know the button. The `xr-spike` unit chooses between the `@react-three/uikit` library and a few hand-made meshes.

### Performance

| Setting | Decision |
|---|---|
| Target | A steady 72 frames a second on Quest 2, about 13.9 ms a frame. The library asks for the highest rate by default; we ask for 72 if the headset lists it |
| Lights | One real-time light at most, no shadow maps |
| Materials | Unlit or simple shading first. Physically based materials need a measured reason |
| Transparency | Few layers, never stacked across the whole view |
| If it misses | Lower the render scale, then raise edge blurring (foveation), then cut layers. Head tracking is never traded away |

Meta's best-practice page recommends most of these but gives no numeric budgets, so the numbers that count are the ones `xr-spike` measures on Dave's headset.

### Privacy

Nothing is sent anywhere. World, duration, motion, sound and volume are saved locally. Intention and reflection text live in memory only and are cleared when the person leaves the reflection screen. Copying is an explicit button that reports success only when the browser confirms it.

## Accessibility

| Area | Plan |
|---|---|
| Keyboard | World choice is a radio group, then settings, then the two start buttons, in reading order. In preview, Space pauses, M mutes and Escape ends, and each has a visible button |
| Screen readers | Phase changes are announced politely ("Paused", "Session complete"). Remaining time is readable on request, not announced every second. The canvas has a short text description per world |
| Contrast | 4.5:1 for text and 3:1 for controls, checked against the brightest frame of each preview image |
| Focus | Starting moves focus to the pause control; ending moves it to the session-complete heading. The notice traps focus while open and returns it on close |
| Errors | VR failure appears beside the Enter VR button in a live region, in plain words, with Preview still available |
| Required fields | None. Intention and reflection are marked optional |
| In VR | Panel text sized for reading at arm's length, large targets, a hover state that does not depend on colour alone |
| Motion | Still is the default when the system asks for reduced motion. The person can change it |

**Friction.** Defaults are filled in (5 minutes, Gentle, sound off), so a first visit is choose, accept the notice, start. One page and no menus. Skip sits beside every optional step.

## Alternatives Considered

| Option | Why not now |
|---|---|
| Native app in Unity, Godot or Unreal | Better rendering control on Quest 2, but install steps, a toolchain and no plain URL. The spec excludes native packages. It is the likely next step if the web falls short |
| Meta's Immersive Web SDK | Allowed by the spec. It would tie the project to one vendor's structure, and the preview and lobby are ordinary React work |
| Plain Three.js without React | Slightly less overhead, but the lobby still wants React and two state systems would need joining |
| Video or 360-degree images | Simple and cheap, but the spec requires worlds with real depth |
| Per-world session logic | Faster for one world, and wrong three times when pause changes |

## Implementation Phases

1. Setup, design, and a short experiment on the real headset.
2. First milestone: session core, lobby, The Cosmos, VR entry and panel.
3. The other two worlds, sound, saved settings and intention, reflection.
4. Headset checklist, public URL, clean-up, and the web-or-native decision.

Units, order and estimates are in `docs/plan/plan.json`.

## Testing Strategy

| Level | Covers |
|---|---|
| Unit (Vitest, fake clock) | Session transitions as one table: pause and resume, double start, interruption, finishing once, early exit. Settings: bad saved data, reset. Presentation functions |
| Component | Lobby choices reach the session; unsupported and rejected VR keep Preview available; copy success and failure; denied audio |
| Browser (Playwright) | Start, pause, resume and end in preview for each world with no console errors; repeated starts and world changes; narrow and wide layouts |
| Emulated VR | Enter, press the panel, exit, through the real WebXR code path. It emulates a headset; it proves nothing about comfort or speed |
| On the Quest 2 | The spec's manual checklist, by Dave, with browser version and observed frame rate written down |
| Accessibility | Automated check on lobby, notice and reflection; one keyboard-only pass |

A world gets a check that it renders and that Still does not change between frames. Nobody writes tests for how it looks; Dave judges that.

## Security Considerations

No login, server or secrets. Saved settings are treated as untrusted and validated on read. Text the person types is rendered as text only. The host serves a content policy that allows only the app's own files. Dependencies are pinned with a lockfile.

## Open Questions

| # | Question | Settled by |
|---|---|---|
| 1 | Does React Three XR 6.6 with Three.js 0.188 run cleanly in the Quest 2 browser? | `xr-spike` |
| 2 | Is 72 frames a second reachable with The Cosmos? | `xr-spike`, then `world-cosmos` |
| 3 | Library or hand-made in-world panel? | `xr-spike` |
| 4 | How long will the Quest 2 browser keep getting WebXR fixes? Meta says Horizon OS v2.13 is the headset's last release, with security patches to the end of 2027, and that the browser keeps working. It does not mention WebXR | Watched, not solved |
| 5 | Which static host? | `preflight` |

## Handoff Checklist

- [x] Dave has approved the plan and the scope order
- [ ] The Claude Design artifact is signed off
- [ ] `xr-spike` has answered questions 1 to 3
- [x] Every unit has acceptance criteria and a scope manifest

## Sources

- [Meta: Quest 2 and Quest Pro legacy support](https://developers.meta.com/vr/resources/quest-2-quest-pro-legacy-support/)
- [Meta: WebXR performance best practices](https://developers.meta.com/vr/documentation/web/webxr-perf-bp/)
- [React Three XR: store options](https://github.com/pmndrs/xr/blob/main/docs/tutorials/store.md)
- [React Three XR: development setup](https://github.com/pmndrs/xr/blob/main/docs/getting-started/development-setup.md)
