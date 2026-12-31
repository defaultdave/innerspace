# Public HTTPS URL opened from the headset

Plan unit `launch` · Route: human-led · Depends on: `qa-pass` · Expected 0.07 days (0.05 / 0.05 / 0.15)

## Outcome

Anyone can open InnerSpace from a public address, and it works from the headset with no Mac involved.

## Acceptance criteria

- [ ] The public address serves the build from `main` over HTTPS
- [ ] Dave has opened it on the Quest 2 with the cable unplugged, entered VR and finished a session
- [ ] The host allows only the app's own files to load, and no analytics are switched on
- [ ] The Vercel project is `innerspace-claude`, and `innerspace-vr` has not been touched
- [ ] Rolling back to the previous version has been tried once, or its command is written down

## Scope

```
SCOPE MANIFEST:
  IN SCOPE:
    - Production settings and the first public check
  OUT OF SCOPE:
    - The Vercel project `innerspace-vr`, which is a separate build
    - A custom domain
    - Any store listing
    - docs/spec, docs/plan (unless listed below)
  in_scope_globs:
    - vercel.json
    - README.md
```

## Context

Design: `docs/designs/2026-12-31-innerspace.md`. Requirements: `docs/spec/InnerSpace-VR-Spec.md`. Stack: `.claude/standards/stack-decisions.md`.

## Open questions

None.
