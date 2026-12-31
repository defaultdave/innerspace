# Claude Design artifact: lobby, notice, in-VR panel and the look of each world

Plan unit `design` · Route: human only · Depends on: none · Expected 0.32 days (0.15 / 0.3 / 0.6)

## Outcome

Dave has signed off one Claude Design artifact that says what the lobby, the notice, the in-VR panel and each world look like, so nobody designs in code.

## Acceptance criteria

- [ ] The artifact shows the lobby at a phone width and a wide width, with one world selected
- [ ] It shows the comfort notice, the paused state, the session-complete state and the VR-unavailable message
- [ ] It shows the in-VR panel with Pause, Mute, Volume, Motion, End and remaining time, at a size readable at arm's length
- [ ] It shows one composition for each of the three worlds: point of interest, depth layers and palette, all from section 4 of the spec
- [ ] Colours, type sizes and spacing are listed as named tokens, and text contrast is at least 4.5:1
- [ ] Dave has signed it off, and the date and link are in `docs/plan/DECISIONS.md`

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - One artifact, capped at its estimate of about two hours
  OUT OF SCOPE:
    - Any code
    - A Figma version
    - The Sanctuary world
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - docs/plan/DECISIONS.md
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

Which direction Dave prefers, settled by option rounds on the artifact.
