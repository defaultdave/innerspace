# InnerSpace

A few quiet minutes, seated, in a calm 3D world. It runs in a browser on a computer or phone, and in VR from the browser of a Meta Quest. There is no account, no tracking, and nothing to install.

This is a wellness and creative experience. It is not a medical device or a treatment, and it makes no health claims.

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
| `pnpm build`, `pnpm preview` | Build, then serve the build |

## Try it in a headset

VR needs HTTPS, or `localhost`. With a Quest in developer mode on a USB cable, this lets its browser open the Mac's own server:

```bash
adb reverse tcp:5173 tcp:5173
```

Then open `http://localhost:5173` in the Quest browser, choose a world, and press Enter VR. In The Cosmos and the Happy Path you travel slowly along a trail, past animals or friendly aliens. Choose Gentle or Still to stay in one place. A tray of controls sits low in front of you. It tucks itself away after a few seconds; point at Controls, or press A or X, to bring it back.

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
| VR in an emulated Quest 2: enter, pause, resume, change motion and volume, interrupt, end, enter again | Pass |
| Drawing load with the tray closed, one eye | About 105 draws and 260,000 triangles at most |
| A real Quest: comfort (above all, of travelling), depth, frame rate, text size | **Not verified** |
| Screen reader pass, phones, sound by ear | **Not verified** |

## Assets

The worlds, pictures and sound are original and made for this project. Fonts are Marcellus and Hanken Grotesk (SIL Open Font License). Controller models in `public/xr-profiles` come from [WebXR Input Profiles](https://github.com/immersive-web/webxr-input-profiles) (MIT, licence included).
