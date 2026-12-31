# Acceptance criteria and the manual Quest checklist, with fixes

Plan unit `qa-pass` · Route: human-led · Depends on: `vr-session`, `world-abstract`, `world-path`, `audio`, `settings-intention`, `reflection` · Expected 0.27 days (0.1 / 0.25 / 0.5)

## Outcome

Every acceptance criterion in the spec that applies to what was built has an honest result: pass, fail or not verified.

## Acceptance criteria

- [ ] `docs/acceptance.md` lists AC-01 to AC-12 with a result and the evidence, and marks anything cut as not built
- [ ] Dave has run the spec's manual Quest checklist, with headset and browser versions and observed frame rates written down
- [ ] Repeated starts, ends and world changes give no uncaught errors in preview or VR
- [ ] A keyboard-only pass and an automated accessibility check of the lobby have no serious findings
- [ ] The network log for a full session shows only the app's own files
- [ ] Faults found are fixed or listed as known limitations
- [ ] Quality gates pass: `pnpm check` (typecheck, lint, test, build)

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - Checking and fixing what was built
  OUT OF SCOPE:
    - Units that did not make the weekend
    - New features
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - docs/acceptance.md
    - e2e/**
    - src/**
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

None. Dave does the headset checks.
