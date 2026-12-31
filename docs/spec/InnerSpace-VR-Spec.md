# InnerSpace VR — MVP Product & Engineering Specification

**Version:** 0.1  
**Date:** December 31, 2026  
**Status:** Implementation brief for independent coding agents  
**Target:** Meta Quest browser (immersive WebXR), plus desktop/mobile preview

## 1. Product vision

InnerSpace is a personal, immersive audiovisual retreat for quiet reflection, mindfulness, creative exploration, and emotional grounding. A user chooses a virtual environment, sets a comfortable session length, and enters a slowly evolving world where the experience—not a game, score, or feed—is the focus.

The experience should feel like an original, beautifully produced interactive art installation. It should be inviting, calm, spacious, and emotionally expressive rather than resembling a clinical dashboard.

### Design principles

- **Presence over complexity:** no tasks, rewards, social features, or forced interactions during the session.
- **Comfort over intensity:** immersion comes from spatial scale, depth, lighting, atmosphere, and sound—not flicker, rapid motion, or perceptual overload.
- **Agency:** the user controls visual motion, volume, session length, pausing, and exit.
- **Privacy:** no account, telemetry, cloud journal, or transmission of personal information in the MVP.
- **Honest positioning:** a wellness/creative experience, not a medical device, treatment, ketamine substitute, or tool to induce dissociation. Do not claim therapeutic outcomes or a 24–48-hour neuroplastic effect.

## 2. Goals and scope

### MVP (required)

1. A polished, responsive lobby with scene selection, previews, session settings, and a clear way to start.
2. Three distinct original environments, described below.
3. Fully immersive, headset-tracked stereoscopic WebXR rendering on supported Quest browsers.
4. A fully usable non-XR desktop/mobile preview using the same scenes and session logic.
5. A calm, timed session with optional environmental sound, pause/resume, and reliable end/exit controls.
6. Accessibility, comfort, privacy, and graceful error handling.
7. A reproducible TypeScript codebase, README, runnable tests, and a manual Quest test checklist.

### Out of scope

Native APK/store publication, AI-generated personalized therapy, voice conversations, multiplayer, backend, user accounts, cloud storage, medical assessments, physiological tracking, and integration with drugs or clinical equipment. Do not require paid assets, a commercial API, a specific headset accessory, or external audio streaming.

## 3. User journey

| Step | User experience |
| --- | --- |
| 1. Open | The lobby presents scene previews and a simple, uncluttered introduction. |
| 2. Configure | Select a world and duration, adjust environmental sound and motion, optionally enter a short private intention. |
| 3. Start | Choose Enter VR (if available) or Start Preview. Show a concise comfort notice and require an explicit start interaction. |
| 4. Settle | A short, gentle transition from the chosen world's initial view; no sudden blackouts or camera moves. |
| 5. Experience | The user can look around freely. No required interaction. A discreet accessible control panel can pause, mute, or end the session. |
| 6. Return | When time expires, the scene settles and shows a clear session-complete action. The user may exit immersive mode at any point. |
| 7. Reflect | Optional brief check-in. Skip directly back to the lobby at any time. |

The timer begins only after successful session entry or preview start. Pause freezes elapsed session time; resuming does not restart the duration. A user who ends or exits early must not be recorded as completing a timed session.

## 4. Visual design: the worlds

Create original scenes rather than cloning existing VR applications. Each world must work in stereo in 3D; a flat background alone is not sufficient. Scenes should have an authored composition with a comfortable point of interest and subdued peripheral motion. Use procedural geometry/materials/lighting and local assets as appropriate.

### A. The Cosmos — awe and perspective

A peaceful expanse of stars and distant, softly colored celestial clouds. Layer the environment to communicate vastness without making the user feel as though they are moving through space. A distinct, softly lit celestial form creates a natural resting point for the gaze. Use stable star brightness and restrained color variation: no twinkling flashes or rapid zoom.

**Palette:** midnight indigo, muted violet, soft teal and warm ivory.

### B. The Abstract — contemplative visual art

A sculptural gallery-like space with original, softly lit organic shapes and graceful flowing forms. Shapes may evolve gradually, but the viewer's camera and floor/reference frame remain stable. Prefer large, low-contrast forms over tightly spaced repeating lines, high-contrast patterns or rapidly changing luminance. The still option must produce an intentional, attractive composition.

**Palette:** muted rose, blue-green, lavender and deep charcoal.

### C. Choose the Happy Path — hope and renewal

A seated viewpoint overlooking an original dreamlike landscape with a warm, winding path leading toward a bright but comfortable horizon. Gentle haze, distant hills, and softly colored vegetation suggest a new beginning. The user does not travel along the path automatically. Leave space for quiet reflection.

**Palette:** soft gold, dusty pink, sage, pale blue and warm neutrals.

### Optional stretch world: The Sanctuary

A quiet clearing or garden with trees, a pond, and diffuse natural light, designed for grounding. No unexpected wildlife close-ups, jump scares, moving floor, or forced movement.

### Visual quality requirements

- Each required world must look meaningfully different in shape, composition, depth, and atmosphere—not just recolored.
- Maintain consistent typography, buttons, controls, and a coherent visual identity in the lobby.
- Use a dark, understated interface that lets the scene previews lead. Avoid unnecessary badges, filler text, tutorial walls, and visual clutter.
- No copyrighted third-party artwork/music unless provided or explicitly licensed for redistribution. Record asset provenance in the README.
- Background/ambient sound is optional, non-musical, original or properly licensed; no autoplay or network dependency.

## 5. Functional requirements

### FR-01 — Lobby and configuration

- Three scene cards, each with a name, brief intention, and representative preview.
- Duration presets: 3, 5 (default), and 10 minutes.
- Visual motion: Still / Gentle (default).
- Environmental sound: on/off (default off) and volume, with mute always available.
- Optional single-line session intention, maximum 120 characters.
- Configuration values persist locally, with a reset-to-defaults action. The intention does not persist unless the user explicitly opts into retaining it (no retention option needed in MVP).
- Enter VR and Start Preview are distinct controls. Check immersive-VR support at runtime; do not infer support from user-agent or headset model.
- If immersive VR is unavailable or fails to start, show an informative status and retain preview mode access.

### FR-02 — Runtime

- Maintain correct default orientation and full positional/rotational head tracking in VR. Do not animate or override the headset camera.
- Share each scene implementation between the headset and desktop/mobile preview.
- Preview supports simple mouse/touch look controls without forced movement. No automatic camera rotation or constant scroll/drag requirement.
- Render scene motion smoothly independent of framerate; pause and still mode must honor their definitions.
- Support a stable session lifecycle: ready, active, paused, finished, exited. Prevent double-start and conflicting timers.
- Require no positional movement or standing. The experience must be usable seated with controllers. Hand tracking is optional.
- End and pause controls must be discoverable and usable in immersive mode, not merely HTML on the desktop page.
- VR headset pause, interruption, or session termination must leave the application in a recoverable state. Do not keep audio running after exit, visibility loss, or interruption.
- Do not trap the user in an immersive session; browser/headset exit behavior must remain available.

### FR-03 — Session pacing

- Gentle initial transition, stable main section, gentle settling at the end. Avoid abrupt luminance changes.
- Total active elapsed time includes transitions. Use monotonic elapsed time, not frame counts.
- Render a discreet remaining-time display on the control panel, not a countdown constantly over the scene.
- Allow changing volume, motion, mute, and pausing without restarting the scene.
- Pause stops advancing the session animation and timer, while head tracking stays live.
- End Session immediately stops session activity and audio, leaving or offering a simple direct exit from immersive mode.
- On completion, present a neutral message. No streaks, celebratory effects, or encouragement to repeat or lengthen sessions.

### FR-04 — Optional reflection

- Ask no more than two optional questions:
  - How grounded do you feel now? (1–5)
  - Anything you want to remember? (optional short free text)
- Provide a Skip button. No clinical scores or mood diagnosis.
- Reflection data must not be persisted by default. Allow the user to explicitly copy their reflection to the clipboard; keep it in memory until they leave the reflection screen. Show a copy success/failure state only when the result is known.
- Never send intention/reflection text off-device. No analytics.

## 6. Comfort, accessibility, and safety requirements

- No intentional strobe, flicker sequences, frequency entrainment, high-contrast rapidly changing patterns, rapid zoom, or forced camera motion.
- Do not attach scenery to the user's head in a way that creates unstable depth or excessive visual movement.
- Limit contrast, fine patterns, movement, and sudden changes. A Still setting disables optional scene animation and honors prefers-reduced-motion on the non-XR interface.
- Provide immediately accessible pause, mute, and exit actions in both modes.
- Show a concise notice before use: use comfortably seated; stop if dizzy, nauseated, disoriented, anxious, or uncomfortable; consult a clinician if you have relevant medical conditions or a history of seizures. Do not use while intoxicated or while experiencing effects of sedating/dissociative medication.
- Do not promise medical safety or seizure-proof content. Formal accessibility/photosensitivity validation and clinical testing are outside MVP scope.
- Keyboard-accessible desktop lobby and controls, clear focus, readable contrast, accessible labels, and functional touch layout. In XR, use readable world-space labels, stable placement, sufficiently large interaction targets, and a controller-accessible panel.
- No unrequested audio. Smooth volume changes; no unexpected loud effects.
- No automatic replay, forced prolonged use, or escalating stimulation.

## 7. Engineering constraints

### Recommended baseline stack (for fair comparison)

- React + TypeScript, strict mode.
- Vite (single-page application); Three.js + React Three Fiber.
- `@react-three/xr` for WebXR session, headset and controller integration; Meta's current immersive web SDK is a permissible alternative if the implementation explains the change.
- Standard Web Audio or ordinary browser audio for optional environmental sound. No proprietary SDK required.
- State management: React state/context/reducer or Zustand; choose and explain.
- Vitest for unit tests, with React Testing Library and/or Playwright if useful for behavioral tests.

Use compatible, pinned direct dependencies and commit a package-manager lockfile. Document Node and package-manager requirements. Avoid unnecessary dependencies and unverified assets. A locally runnable build is mandatory; a deployment to an HTTPS static host is optional.

### Implementation guidance

The following module split is a suggestion, not a required directory layout:

```
src/
  app/              # Lobby, settings, flow/navigation
  scenes/           # Shared scene definitions, geometry, lighting
  xr/               # Capability, entry/exit, immersive controls
  session/          # Lifecycle, clock, settings and audio
  reflection/       # Optional private check-in
  components/       # Shared accessible interface primitives
  tests/            # Unit and behavioral tests
```

- Keep session state/timing independent of the rendering layer so it is deterministic in tests.
- Centralize scene metadata and registry; adding another scene should not require rewriting session logic.
- Clean up timers, XR listeners, animation, Three.js resources, and audio when their owner unmounts or the session ends.
- Avoid React per-frame state updates for the scene; use the renderer's frame loop with refs/uniforms where appropriate.
- Prefer lightweight procedural assets, modest draw calls and texture/shader complexity. Support a documented lower-quality/low-motion path if performance is constrained, without sacrificing stable camera tracking.
- Bundle required assets locally. The app must not depend on internet services at runtime beyond hosting its own files.
- Use a secure context (HTTPS) for headset WebXR testing. Opening the URL on a headset must be sufficient to use the app; no desktop tether necessary.
- Do not fake successful immersive entry. A flat canvas, simulated stereo effect, or desktop mock is not a substitute for WebXR.

## 8. Acceptance criteria

| ID | Required verification |
| --- | --- |
| AC-01 | Clean install using lockfile, successful typecheck, tests and production build. README commands work. |
| AC-02 | Desktop and mobile lobby allow selecting each of three scenes, setting duration/motion/audio and opening a usable preview. |
| AC-03 | Required scenes are visibly distinct, fully 3D, and render without errors in preview. |
| AC-04 | Detects WebXR support correctly and handles unsupported/rejected entry; actual immersive VR path uses headset tracking and can be exited. |
| AC-05 | On a supported Quest, a seated user can enter VR from the browser and use pause/mute/end controls without relying on the desktop UI. |
| AC-06 | Session time progresses only while active, pauses/resumes correctly, completes once, and handles early exit and interruptions. Unit-test edge cases with a fake clock. |
| AC-07 | Sound is off at startup; when enabled it begins only after user interaction, responds to mute/volume, and stops on pause/exit/visibility loss. A denied audio context fails gracefully. |
| AC-08 | Still mode removes nonessential environmental animation; no intentional flashing, abrupt transitions, or forced camera movement. |
| AC-09 | Settings persist across reloads and reset correctly. Intention/reflection are optional, not transmitted, and not persisted by default. Copy/skip works. |
| AC-10 | Controls have accessible names, focus treatment and keyboard/touch access; inspect responsive layout at narrow and wide widths. |
| AC-11 | No uncaught errors during repeated scene changes, session starts/ends, or unsupported XR attempts. |
| AC-12 | Delivery clearly distinguishes tests that actually passed from hardware tests that remain unverified. No unsupported clinical claims. |

### Manual Quest checklist

1. Open the HTTPS URL in the Quest browser; confirm immersive VR is reported available.
2. Enter each scene seated; check stereo depth, head tracking, comfortable scale, and visible text.
3. Open the in-world controls, pause/resume, mute/unmute, change motion, and end.
4. Remove/replace the headset or use system menu to interrupt the session; confirm safe audio/session cleanup and recovery.
5. Run one complete timed session and one early exit.
6. Look for visible stutter, unexpected motion, uncomfortable patterns, controller interaction issues, and abrupt brightness changes. Record headset/browser version and actual observations. Optimize toward the supported headset refresh rate; do not invent hardware measurements.

If no Quest is available, test capability checks and supported behavior with mocks where appropriate, verify the real WebXR code path by inspection, and mark AC-05/headset behavior as **not hardware verified**.

## 9. Deliverables

- Source repository, with all required implementation files.
- README with setup, build, test, deployment, design decisions, asset licenses, and headset instructions.
- Automated tests and reported results.
- Representative screenshots or recordings, if supported by the environment.
- Completed acceptance-criteria checklist with pass/fail/not verified status and known limitations.

A working MVP is preferred to a large scaffold with unimplemented features. Do not add paid services, authentication, clinical claims, or stretch features at the expense of the baseline.

## 10. Independent implementation challenge

Give this exact specification to each coding agent. Each agent should work independently, use its own implementation decisions, and produce a runnable app. Do not compare intermediate source or accept one agent's code as input to the other. Both may consult public technical documentation. Do not rank an implementation solely on whether it resembles the reference imagery or uses the exact suggested directory layout.

### Comparison rubric (100 points)

| Category | Points | Evaluation |
| --- | ---: | --- |
| VR implementation | 25 | Real WebXR path, headset/controller handling, immersive session controls, graceful fallback. |
| Visual quality and original atmosphere | 20 | Distinct immersive worlds, visual composition, cohesive product design. |
| Session UX and functionality | 20 | Configuration, timing, pause/resume, audio, exit, reflection. |
| Engineering quality | 15 | Type safety, architecture, maintainability, cleanup, reproducible build. |
| Comfort, accessibility and privacy | 15 | Meets non-strobe/no-forced-motion constraints, accessible controls, honest framing and local-only data. |
| Testing and handoff | 5 | Useful automated tests, manual checklist, truthful verification and README. |

Score actual demonstrated functionality, not promises in the README. Compare both at the same viewport, headset (if available), session settings, and build conditions. Mark hardware-dependent scores provisional when neither implementation has been tested on a physical headset. A serious comfort/privacy violation or fake immersive implementation is a blocking deficiency, regardless of total score.

## 11. Technical references

- Meta WebXR overview: https://developers.meta.com/vr/documentation/web/webxr-overview/
- Meta React WebXR starter: https://github.com/meta-quest/webxr-first-steps-react
- React Three XR documentation: https://pmndrs.github.io/xr/docs/
- Meta VR design best practices: https://developers.meta.com/vr/design/bp-overview/

## 12. Future ideas (not MVP commitments)

The Sanctuary world, spatial soundscapes, importing user-owned original audio, custom scene authoring, additional user-controlled grounding exercises, mixed reality transitions, and optional local-only export. Revisit any health-oriented features with qualified clinicians and appropriate testing; do not infer therapeutic benefit from visual immersion alone.
