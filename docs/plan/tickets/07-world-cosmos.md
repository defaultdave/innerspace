# The Cosmos, with look-around controls in the preview

Plan unit `world-cosmos` · Route: human-led · Depends on: `design`, `scaffold`, `xr-spike` · Expected 0.32 days (0.15 / 0.3 / 0.6)

## Outcome

The Cosmos is a place worth sitting in: still stars at many depths, soft distant clouds, and one gently lit form to rest the eyes on.

## Acceptance criteria

- [ ] It matches the signed-off composition and the palette in section 4 of the spec
- [ ] Stars, clouds and the main form sit at clearly different depths, and it reads as deep in stereo on the headset
- [ ] Star brightness never flickers, nothing zooms, and the camera is never moved by the scene
- [ ] Still looks finished and does not change between frames; Gentle moves slowly and stops when the session pauses
- [ ] Opening and closing transitions are gradual, with no jump in brightness
- [ ] In the preview, mouse and touch look around, and the view never turns by itself
- [ ] On the Quest 2 it holds the frame rate target set by `xr-spike`, and the measured figure is in the pull request
- [ ] Leaving and re-entering ten times shows no errors and no steady growth in graphics memory
- [ ] The placeholder world is gone
- [ ] Quality gates pass: `pnpm check` (typecheck, lint, test, build)

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - The Cosmos and its preview image
    - Look-around controls in `SceneHost`
  OUT OF SCOPE:
    - The other two worlds
    - Entering VR (`vr-session`); test on the headset with the spike branch
    - Sound (`audio`)
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - src/scenes/cosmos/**
    - src/scenes/shared/**
    - src/scenes/placeholder/**
    - src/scenes/SceneHost.tsx
    - public/previews/cosmos.*
    - e2e/cosmos.spec.ts
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

Whether it looks and feels right. Dave decides on the headset.
