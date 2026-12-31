# GitHub repo, static host, Node 24, Quest 2 in developer mode

Plan unit `preflight` · Route: human only · Depends on: none · Expected 0.17 days (0.1 / 0.15 / 0.3)

## Outcome

Everything the build needs outside the code exists: the repository, the host, the right Node version and a headset that can open a page from the Mac.

## Acceptance criteria

- [ ] Every row in `docs/plan/preflight.md` is ticked
- [ ] `adb devices` lists the Quest 2 and a page served from the Mac opens in its browser
- [ ] No secret was typed into a chat, a ticket or a file in the repository

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - The runbook, row by row
  OUT OF SCOPE:
    - Application code (`scaffold`)
    - Automated merge setup (decided against, 2026-12-31)
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - docs/plan/preflight.md
    - .node-version
    - .gitignore
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

None.
