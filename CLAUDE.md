# InnerSpace

Calm WebXR app. Start with `README.md`; decisions are in `docs/plan/DECISIONS.md` and the design in `docs/designs/`.

## Tooling

- React 19, TypeScript, Vite, Three.js, React Three Fiber, `@react-three/xr`, Vitest. pnpm runs everything on Node 24.
- `pnpm check` must pass before a change is done.

## Rules

- `src/lib` never imports React or Three.js.
- Travel slides the world past the person, slowly and at a steady speed, and only in the Travel setting. In The Kaleidoscope, Gentle also moves the tunnel past the person, as its brief asks (`docs/kaleidoscope.md`). It never turns the view, and it eases in and out. Still means nothing changes between frames.
- Creatures stay about three metres or more from the trail and take about two seconds to appear.
- No network calls beyond the app's own files, no analytics, no health claims.
- The Vercel project is `innerspace-claude`. Never touch `innerspace-vr`, which is a separate build.
- An emulated headset result is never reported as a real one.
