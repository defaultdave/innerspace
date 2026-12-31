# Session phases, clock and settings types, tested with a fake clock

Plan unit `session-core` · Route: agent fan-out · Depends on: `scaffold` · Expected 0.12 days (1 / 1 / 2 review rounds, 10 owner minutes)

## Outcome

The rules of a session exist as plain functions that can be tested in milliseconds: when time counts, what pausing means and what counts as finishing.

## Acceptance criteria

- [ ] Time counts only while the session is active, and a pause of any length adds nothing
- [ ] A second start is ignored while a session is running
- [ ] An interruption pauses the session, and it never resumes by itself
- [ ] A session finishes once, and only by using its full duration; ending early gives `exited`
- [ ] The opening, steady and settling segments are part of the total time
- [ ] Motion, mute and volume can change in any phase without touching elapsed time
- [ ] All of the above are covered by one table-driven test with a fake clock
- [ ] Quality gates pass: `pnpm check` (typecheck, lint, test, build)

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - Session state, events, the function that applies them, and the clock interface
    - Types and defaults for world, duration, motion, sound and volume
  OUT OF SCOPE:
    - Any screen (`lobby`, `vr-session`)
    - Saving settings (`settings-intention`)
    - Playing sound (`audio`)
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - src/lib/session/**
    - src/lib/settings/**
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

None. Signatures are in the design doc.
