# Choose the Happy Path

Plan unit `world-path` · Route: agent fan-out · Depends on: `world-cosmos` · Expected 0.23 days (1 / 2 / 5 review rounds, 30 owner minutes)

Starts only after `vr-session` closes, by the scope decision of 2026-12-31. Order: worlds, sound, settings, reflection.

## Outcome

Choose the Happy Path is a seated view over a dreamlike landscape, with a warm path winding toward a bright, comfortable horizon.

## Acceptance criteria

- [ ] It matches the signed-off composition and the palette in section 4 of the spec, and is clearly a different place from the other worlds
- [ ] The path, hills and plants are real geometry at different depths, with gentle haze
- [ ] The person never travels along the path
- [ ] The horizon is bright without glare, and there are no sudden brightness changes
- [ ] Still is an intentional composition and does not change between frames; Gentle is slow and stops on pause
- [ ] It holds the same frame rate target as The Cosmos on the Quest 2, measured by Dave before merge
- [ ] Leaving and re-entering shows no errors
- [ ] Quality gates pass: `pnpm check` (typecheck, lint, test, build)

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - One world folder and its preview image
  OUT OF SCOPE:
    - Changes to `SceneHost`, `src/scenes/shared` or another world
    - Sound
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - src/scenes/happy-path/**
    - public/previews/happy-path.*
    - e2e/happy-path.spec.ts
```

## Intended precedent

`src/scenes/cosmos`

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

None.
