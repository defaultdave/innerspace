# The Abstract

Plan unit `world-abstract` · Route: agent fan-out · Depends on: `world-cosmos` · Expected 0.22 days (1 / 2 / 4 review rounds, 30 owner minutes)

Starts only after `vr-session` closes, by the scope decision of 2026-12-31. Order: worlds, sound, settings, reflection.

## Outcome

The Abstract is a quiet gallery of large, softly lit organic forms that change slowly while the room stays still.

## Acceptance criteria

- [ ] It matches the signed-off composition and the palette in section 4 of the spec, and is clearly a different place from The Cosmos
- [ ] Forms are large and low in contrast, with no tight repeating lines
- [ ] The floor and frame of reference never move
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
    - src/scenes/abstract/**
    - public/previews/abstract.*
    - e2e/abstract.spec.ts
```

## Intended precedent

`src/scenes/cosmos`

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

None.
