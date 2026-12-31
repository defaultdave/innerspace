# Optional check-in with copy and skip

Plan unit `reflection` · Route: agent fan-out · Depends on: `lobby` · Expected 0.12 days (1 / 1 / 2 review rounds, 10 owner minutes)

Starts only after `vr-session` closes, by the scope decision of 2026-12-31. Order: worlds, sound, settings, reflection.

## Outcome

After a session, a person can answer up to two gentle questions, copy the answers, or skip.

## Acceptance criteria

- [ ] It appears after a finished session, and after an early end only if the person chooses it
- [ ] It asks how grounded they feel from 1 to 5 and offers a short optional note, and neither is required
- [ ] Skip is always visible and returns to the lobby
- [ ] Copy says it worked only when the browser confirms it, and says so plainly when it fails
- [ ] Answers are never stored or sent, and are cleared on leaving
- [ ] There is no score, diagnosis, streak or prompt to do another session
- [ ] Quality gates pass: `pnpm check` (typecheck, lint, test, build)

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - The reflection screen and copy
  OUT OF SCOPE:
    - Saving or exporting reflections
    - Reflection inside VR; it appears on the page after leaving
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - src/reflection/**
    - src/app/App.tsx
    - e2e/reflection.spec.ts
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

None.
