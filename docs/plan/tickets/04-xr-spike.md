# On the Quest 2: enter VR, press a panel button, interrupt, exit, read the frame rate

Plan unit `xr-spike` · Route: human only · Depends on: `preflight` · Expected 0.23 days (0.1 / 0.2 / 0.5)

## Outcome

We know, from Dave's own Quest 2, that the web route works, how fast it is, and how to build the in-VR panel.

## Acceptance criteria

- [ ] A throwaway page enters immersive VR on the Quest 2 with working head tracking
- [ ] A controller presses a button inside VR, built once with `@react-three/uikit` and once by hand, and one is chosen with a reason
- [ ] Taking the headset off, opening the system menu and ending from the browser are each tried, and what the page is told each time is written down
- [ ] The frame rates the headset offers, and the rate held with about 5,000 stars and three overlapping cloud layers, are written down
- [ ] `docs/plan/spikes/xr.md` answers design questions 1 to 3 and says go, go with changes, or stop
- [ ] The headset software and browser versions are recorded

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - Throwaway code on a branch that is not merged
    - The written findings
  OUT OF SCOPE:
    - Production code
    - Worlds, lobby and session rules
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - docs/plan/spikes/xr.md
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

The three open questions this unit exists to answer. Dave wears the headset.
