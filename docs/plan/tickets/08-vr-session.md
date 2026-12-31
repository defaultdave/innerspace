# Enter VR, in-world panel, interruption, end and return to the lobby

Plan unit `vr-session` · Route: human-led · Depends on: `xr-spike`, `lobby`, `world-cosmos` · Expected 0.34 days (0.15 / 0.3 / 0.7)

## Outcome

From the Quest browser, a seated person enters VR, runs a timed session using only the controllers, and gets back to the lobby however the session ends. This closes the first milestone.

## Acceptance criteria

- [ ] Enter VR appears only when the browser reports immersive VR support, checked when the page runs
- [ ] If VR is unavailable, refused or fails, a plain message appears and Start Preview still works
- [ ] The comfort notice cannot be skipped by the browser's own offer to enter VR
- [ ] The timer starts only once the headset session exists
- [ ] The in-VR panel offers pause or resume, motion, end and remaining time, stays where it is placed, and can be opened without knowing a hidden button
- [ ] Mute and volume are on the panel, wired to session settings, and hidden while sound is marked unavailable
- [ ] Removing the headset or opening the system menu pauses the session, and it waits for the person to resume
- [ ] Ending from the panel, the system menu or the browser all return to a working lobby
- [ ] The headset emulator can never start in the built app
- [ ] Dave has completed one timed session and one early exit on the Quest 2
- [ ] Quality gates pass: `pnpm check` (typecheck, lint, test, build)

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - VR support check, entry, exit and interruption
    - The in-VR panel
  OUT OF SCOPE:
    - Playing sound (`audio`)
    - New worlds
    - Hand tracking, teleporting, walking
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - src/xr/**
    - src/app/**
    - src/scenes/SceneHost.tsx
    - e2e/vr.spec.ts
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

Panel position and size. Dave decides on the headset.
