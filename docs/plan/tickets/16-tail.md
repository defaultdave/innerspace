# README, spike code removed, checklist completed, web-or-native decision

Plan unit `tail` · Route: human-led · Depends on: `launch` · Expected 0.11 days (0.05 / 0.1 / 0.2)

## Outcome

The project is left in a state someone can pick up, with a decision on whether it stays on the web.

## Acceptance criteria

- [ ] The README covers setup, tests, deployment, design decisions, where assets came from, headset instructions and known limits, with no therapeutic claims
- [ ] Spike branches and unused code are gone
- [ ] Three screenshots or recordings are in the README
- [ ] `docs/plan/DECISIONS.md` records stay on the web, or try a named 3D tool, with the frame rates and comfort notes behind it
- [ ] Units that did not make the weekend are open tickets or marked cut
- [ ] The delta log has its actuals and read-back filled in

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - README, clean-up, the decision and the read-back
  OUT OF SCOPE:
    - Starting work in another 3D tool
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - README.md
    - docs/**
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

Web or native. Dave decides.
