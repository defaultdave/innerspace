# Settings saved across reloads, reset, and the unsaved intention field

Plan unit `settings-intention` · Route: agent fan-out · Depends on: `lobby` · Expected 0.12 days (1 / 1 / 2 review rounds, 10 owner minutes)

Starts only after `vr-session` closes, by the scope decision of 2026-12-31. Order: worlds, sound, settings, reflection.

## Outcome

The lobby remembers a person's choices between visits, can be reset, and offers a private line for an intention that is never kept.

## Acceptance criteria

- [ ] World, duration, motion, sound and volume return after a reload
- [ ] Reset puts every default back and clears what was saved
- [ ] Damaged or outdated saved data falls back to defaults without an error
- [ ] The intention field is optional, one line and at most 120 characters
- [ ] The intention is never written to storage or sent anywhere, and is gone after a reload
- [ ] Quality gates pass: `pnpm check` (typecheck, lint, test, build)

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - Saving, reading, checking and resetting settings
    - The intention field
  OUT OF SCOPE:
    - An option to keep the intention
    - Reflection (`reflection`)
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - src/lib/settings/**
    - src/app/lobby/**
    - e2e/settings.spec.ts
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

None.
