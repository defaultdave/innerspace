# Choose a world, duration and motion, accept the notice, start the preview, pause and end

Plan unit `lobby` · Route: agent fan-out · Depends on: `design`, `session-core` · Expected 0.22 days (1 / 2 / 4 review rounds, 30 owner minutes)

## Outcome

A person can choose a world, a length and a motion setting, read the comfort notice, and run a timed session in the browser with pause and end always visible.

## Acceptance criteria

- [ ] Every world found in `src/scenes` appears as a choice with a name, short intention and preview image
- [ ] Duration offers 3, 5 and 10 minutes with 5 selected; motion offers Still and Gentle, starting on Still when the system asks for reduced motion
- [ ] Start Preview opens the notice from section 6 of the spec, and the session starts only after the person accepts
- [ ] Pause, resume and end work by button and by keyboard, and remaining time shows on the controls and not over the scene
- [ ] Finishing shows a neutral message and a way back to the lobby; ending early goes back without claiming completion
- [ ] Mute and volume controls are wired to session settings and stay hidden while sound is marked unavailable
- [ ] Everything works by keyboard and touch with visible focus, and phase changes are announced to screen readers
- [ ] The layout holds at 360 px and 1440 px wide with no sideways scrolling
- [ ] An error while a world loads shows a message and a way back
- [ ] Quality gates pass: `pnpm check` (typecheck, lint, test, build)

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - The page, from choosing to finishing, in preview mode
    - The shared HTML controls and design tokens
  OUT OF SCOPE:
    - Enter VR (`vr-session`); do not show a dead button
    - Look-around controls (`world-cosmos`)
    - Saved settings and the intention field (`settings-intention`)
    - Reflection (`reflection`)
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - src/app/**
    - src/components/**
    - src/lib/presentation/**
    - e2e/lobby.spec.ts
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

None once `design` is signed off.
