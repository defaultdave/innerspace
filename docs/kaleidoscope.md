# The Kaleidoscope

The fourth world: an endless tunnel of translucent forms with an open middle. It is built from David's implementation brief of 31 December 2026, which asked for it as part of InnerSpace.

## How it works

| Part | Where | What it does |
|---|---|---|
| Choices and limits | `src/lib/kaleidoscope/kaleidoscope.ts` | The three shells, five designs, defaults, and checking of saved values |
| Movement | `src/lib/kaleidoscope/motion.ts` | Builds up distance, angle and time from each frame, so changing a speed never moves anything by itself |
| VR panel layout | `src/lib/kaleidoscope/panel.ts` | One list of boxes used for drawing, hover and selection |
| Forms and colour | `src/scenes/kaleidoscope/shaders.ts` | Shapes and shading, all on the graphics chip |
| Drawing | `src/scenes/kaleidoscope/tunnel.ts` | Farthest shell first. Each shell draws depth before colour, so a form's back never doubles through its front |
| Panel, beams and right B | `src/scenes/kaleidoscope/VrPanel.tsx`, `pose.ts` | Recentering moves the tunnel and the panel, never the camera |
| Sound | `src/audio/mixer.ts`, `scripts/make-audio.mjs` | Plays and makes the loops |

**The open middle is guaranteed by construction.** Every form lies beyond a flat plane at its shell's radius, and its depth is limited in the shader after all bending.

**Rows recycle without a jump.** Each row keeps its own number as it moves from slot to slot, and is fully faded before it is reused.

**Two levels of detail.** Rich sees 48 m with fine meshes. Light sees 30 m with coarse ones, and is what Automatic picks in a headset or on a phone. If a headset stays below 62 frames a second for three seconds, the view shortens smoothly, down to 19 m.

## Choices made while building

- Someone whose system asks for reduced motion starts on Still, as in the other worlds. Everyone else starts on Gentle.
- In the preview, Escape closes the settings or brings hidden controls back. In the other worlds it still ends the session.
- If the browser tab is hidden while the controls are away, they come back with the pause, so the way to resume is visible. In VR only the trigger brings them back, as the brief asks.
- The beams, dots and panel are this world's own. The other worlds keep their tray and pointers.
- Music belongs to this world only. The other three keep their wind.

## Where the sound comes from

Four 56-second music loops and four 36-second ambience loops, composed and synthesised by `scripts/make-audio.mjs` from arithmetic. There are no samples, recordings or outside material. `pnpm audio` makes them again and needs ffmpeg. Each file repeats exactly, because every note, reverb tail and filter wraps round the loop.

## Acceptance report, 31 December 2026

"Emulated" means the IWER headset emulator set up as a Quest 2, in Chromium on a Mac. It says nothing about comfort, stereo depth as seen by a person, or the speed of a real headset.

| Check | Result | Evidence |
|---|---|---|
| Install from the lockfile, typecheck, lint, tests, build | Passed | `pnpm check` |
| All five designs on all three shells, desktop and narrow touch preview | Passed | Pictures of each on desktop. On an emulated phone every pair was chosen without an error |
| Continuous depth ahead, beside and behind, clear centre, no recycling seam | Passed on desktop | Nearest point of any form measured over 60 moments: 2.559 m inner, 4.132 m middle, 6.114 m outer. Moving a row to its next slot changes about 0.01% of pixel values |
| One layer changes alone, transparency ends, saving, layer reset | Passed | Unit tests, preview and emulated headset |
| Angle kept on reversal, Off keeps forms moving, Still runs the clock, Pause holds both | Passed | Unit tests and preview |
| Stereo depth, steady tracking, readable text, dots on their beams, **on a real Quest** | **Unverified** | Emulated: both eyes draw, and each dot lights the button under it |
| Hide removes everything, B leaves it hidden, the next trigger only brings it back | Passed, emulated | **Unverified on a real Quest** |
| Right B upright, reclined and straight up, once per press, free head after | Passed, emulated | **Unverified on a real Quest** |
| Volume, mute, interruption, early exit | Passed | Preview and emulated headset |
| Smooth loops | Passed by measurement | **Unverified by ear** |
| Sound refused, and VR entry declined | Passed | Both refusals were forced in the preview browser. The session carried on without sound, and the lobby still offered the preview |
| One complete timed run | Passed on desktop | Real time, 3 minutes with sound: ended at 180.3 s, sound eased out over the last eight, 60 frames a second on average, slowest frame 22 ms |
| Private text and playlist invitations stay out of storage and requests | Passed | Marked text was typed in, then storage and every request searched |
| Headset, browser version, drawing mode, real speed | **Unverified** | See below |

### To finish on a real Quest 2

1. Run a five-minute session. Check depth, comfort, readable text, and that each dot sits at the end of its beam.
2. Lie back, look straight up and press B. The tunnel and panel should line up with you and then stay put while you look around.
3. Hide the panel, press B, then press a trigger. The panel should return without choosing anything.
4. In the lobby choose **Tunnel and music**, then **How the last session ran**. It shows the detail level, frames a second, slowest frame and browser version. Copy them here.
