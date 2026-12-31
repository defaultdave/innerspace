# InnerSpace

A few quiet minutes, seated, in a calm 3D world. It runs in a browser on a computer or phone, and in VR from the browser of a Meta Quest. There is no account, no tracking, and nothing to install.

**Try it: [innerspace-claude.vercel.app](https://innerspace-claude.vercel.app)**

![A small green alien waving from behind a stone beside a winding trail, under a large pale planet](public/previews/cosmos.webp)

This is a wellness and creative experience. It is not a medical device or a treatment, and it makes no health claims.

## Status

Working demo, as of 31 December 2026. All four worlds, timed sessions, sound and VR entry are built and online. The next step is a full check in a real Quest 2, the headset this is aimed at.

| Area | State |
|---|---|
| Lobby, sessions, four worlds, sound, closing note | Built |
| VR entry and in-VR controls | Built, tested with an emulated Quest 2 |
| Real Quest 2: comfort, frame rate, depth, text size | Not recorded yet |
| Screen reader pass, real phones, sound by ear | Not checked yet |
| Staying on the web or moving to another 3D tool | To be decided after the headset check |

## Features

**Four worlds**

| World | What happens |
|---|---|
| The Cosmos | You glide along a glowing trail under a pale planet, past crystals and drifting rocks. Now and then a small alien rises from behind a stone, waves, and goes back to watching the sky |
| The Abstract | You sit in a dim gallery of large, soft forms that turn slowly |
| Choose the Happy Path | You drift along a winding path through green hills toward a warm horizon, past rabbits, deer and sheep, with birds overhead |
| The Kaleidoscope | You float through an endless tunnel of translucent petals, diamonds and ribbons, with the middle always open. You can restyle each of its three layers as you go. [More about it](docs/kaleidoscope.md) |

**Sessions**

- 3, 5 or 10 minutes, with a gentle start and finish
- Pause, resume or end at any time. Taking off the headset or hiding the page pauses the session, and it waits for you
- A short comfort notice before every session
- An optional intention at the start and a closing note at the end. Neither is ever saved or sent, and you can copy the note
- Your world, length, motion and sound choices are remembered on your device, with a reset

**Motion, your choice**

- **Travel** carries you slowly forward in The Cosmos and the Happy Path. It never turns your view. It starts gradually, and Pause and Still stop it at once
- **Gentle** keeps you in one place while the world moves softly
- **Still** stops all scenery movement. It is the starting choice when your system asks for reduced motion

**In VR**

- Enter from the headset's browser and stay seated
- A low tray of controls has pause, end, motion, sound and volume. It tucks itself away after a few seconds; point at Controls, or press A or X, to bring it back
- The Kaleidoscope has a larger panel with everything adjustable. Hide clears it completely and any trigger brings it back. The right B button lines the tunnel up with wherever you are looking, including straight up

**Sound and comfort**

- Soft wind made in code, off until you turn it on. The Kaleidoscope has its own music and ambience, mixed separately
- Keyboard controls in the browser preview: arrow keys look around, Space pauses, M turns sound on or off, Escape ends

## Run it

Needs [pnpm](https://pnpm.io) 10. It fetches the right Node version (24) for this project by itself.

```bash
pnpm install
pnpm dev
```

| Command | What it does |
|---|---|
| `pnpm dev` | Development server |
| `pnpm check` | Types, lint, unit tests and build, the same as CI |
| `pnpm audio` | Makes the Kaleidoscope's sound files again. Needs ffmpeg |
| `pnpm build`, `pnpm preview` | Build, then serve the build |

## Try it in a headset

VR needs HTTPS, or `localhost`. With a Quest in developer mode on a USB cable, this lets its browser open the Mac's own server:

```bash
adb reverse tcp:5173 tcp:5173
```

Then open `http://localhost:5173` in the Quest browser, choose a world, and press Enter VR. The live address above needs no cable.

## How it is built

React, TypeScript and Vite, with Three.js through React Three Fiber and `@react-three/xr`.

| Folder | Holds |
|---|---|
| `src/lib` | Session rules, settings and the list of worlds. No React and no Three.js, enforced by lint, so it is quick to test and could move to another 3D tool |
| `src/scenes` | One folder per world, shared by the preview and VR. `trail.tsx` handles travel, `creatures.tsx` the animals and aliens |
| `src/xr` | VR support, entry and exit, and the in-VR tray |
| `src/app` | The page: lobby, notice, session controls, finish |
| `src/audio` | Environmental sound, made in code |

Session state is a plain reducer behind a small store with the clock passed in, so no state library was needed. World motion runs in the render loop from one clock that stops when the session pauses or the Still setting is on.

If a headset struggles, choose Still, then lower the frame buffer scale or cloud layers in `src/xr/store.ts` and the world's folder.

## Privacy

World, length, motion and sound settings are saved in the browser. The intention and the closing note are held in memory only. The app requests nothing except its own files.

## What has been checked

| Check | Result |
|---|---|
| Types, lint, 20 unit tests, build | Pass |
| All three worlds in a desktop browser | Pass, by eye |
| Lobby layout at phone width, in a desktop browser | Pass |
| VR in an emulated Quest 2: enter, pause, resume, change motion and volume, interrupt, end, enter again | Pass |
| Drawing load, one eye, tray closed | About 105 draws and 260,000 triangles at most |
| A real Quest: comfort (above all, of travelling), depth, frame rate, text size | **Not verified** |
| Screen reader pass, phones, sound by ear | **Not verified** |

## Assets

The worlds, pictures and sound are original and made for this project. The Kaleidoscope's music and ambience are synthesised by `scripts/make-audio.mjs`. Fonts are Marcellus and Hanken Grotesk (SIL Open Font License). Controller models in `public/xr-profiles` come from [WebXR Input Profiles](https://github.com/immersive-web/webxr-input-profiles) (MIT, licence included).
