# Optional environmental sound with volume and mute, on the page and in VR

Plan unit `audio` · Route: agent fan-out · Depends on: `lobby` · Expected 0.20 days (1 / 2 / 3 review rounds, 20 owner minutes)

Starts only after `vr-session` closes, by the scope decision of 2026-12-31. Order: worlds, sound, settings, reflection.

## Outcome

A person can turn on soft environmental sound, set its volume and mute it, on the page and in VR. It never plays unasked and never outlasts the session.

## Acceptance criteria

- [ ] Sound is off on first visit and starts only after the person turns it on and starts a session
- [ ] Volume and mute work on the page and on the in-VR panel, and changes fade rather than jump
- [ ] Sound stops on pause, end, finish, headset interruption and when the page is hidden
- [ ] If the browser refuses audio, the session carries on and a short message says sound is unavailable
- [ ] The sound is made in code or from a file whose licence is recorded in the README, and is not music
- [ ] Repeated sessions never stack one sound on another
- [ ] Quality gates pass: `pnpm check` (typecheck, lint, test, build)

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - The sound engine and connecting it to the session
    - Turning on the sound controls already built in `lobby` and `vr-session`
  OUT OF SCOPE:
    - Sounds placed in 3D space
    - Importing a person's own audio
    - Redesigning either control panel
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - src/audio/**
    - src/lib/features.ts
    - src/app/App.tsx
    - public/audio/**
    - README.md
    - e2e/audio.spec.ts
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

None.
