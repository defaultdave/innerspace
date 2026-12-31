# Vite app with typecheck, lint, tests, build and CI, plus the world contract and a placeholder world

Plan unit `scaffold` · Route: human-led · Depends on: `preflight` · Expected 0.16 days (0.1 / 0.15 / 0.25)

## Outcome

A cloned repository installs, checks, builds and runs with one command each, and shows a placeholder world on a canvas. The lobby and The Cosmos can then be built side by side.

## Acceptance criteria

- [ ] `pnpm install --frozen-lockfile` works on Node 24, and direct dependencies are pinned to exact versions
- [ ] `pnpm check` runs typecheck, lint, test and build, and CI runs the same on every pull request
- [ ] `src/lib/worlds` defines `WorldMeta` and `WorldProps` as in the design doc
- [ ] Each folder in `src/scenes` supplies its own world and is found automatically, so adding a world edits no shared file
- [ ] A `SceneHost` component shows the chosen world, and a placeholder world proves it
- [ ] Nothing in `src/lib` imports React or Three.js, and lint fails if it does
- [ ] `src/lib/features.ts` exists with sound marked unavailable
- [ ] The README has the install, run, check and build commands

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - Project setup and CI
    - World contract, automatic world lookup, `SceneHost`, placeholder world
  OUT OF SCOPE:
    - Session rules (`session-core`)
    - Lobby layout (`lobby`)
    - Look-around controls and any real world (`world-cosmos`)
    - VR (`vr-session`)
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - package.json
    - pnpm-lock.yaml
    - pnpm-workspace.yaml
    - *.config.*
    - tsconfig*.json
    - index.html
    - .github/workflows/**
    - .prettierrc*
    - README.md
    - src/main.tsx
    - src/app/App.tsx
    - src/lib/worlds/**
    - src/lib/features.ts
    - src/scenes/SceneHost.tsx
    - src/scenes/placeholder/**
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

None. Versions are in `.claude/standards/stack-decisions.md`.
