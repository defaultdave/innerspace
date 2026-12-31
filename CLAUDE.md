# InnerSpace

Calm WebXR app. Start with `README.md`; decisions are in `docs/plan/DECISIONS.md` and the design in `docs/designs/`.

## Tooling

- React 19, TypeScript, Vite, Three.js, React Three Fiber, `@react-three/xr`, Vitest. pnpm runs everything on Node 24.
- `pnpm check` must pass before a change is done.

## Rules

- `src/lib` never imports React or Three.js.
- Worlds never move the camera, the origin or the floor. Still means nothing changes between frames.
- No network calls beyond the app's own files, no analytics, no health claims.
- The Vercel project is `innerspace-claude`. Never touch `innerspace-vr`, which is a separate build.
- An emulated headset result is never reported as a real one.
