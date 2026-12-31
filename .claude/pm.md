---
project: innerspace
mode: project
---

# PM card: InnerSpace

gate: pnpm check
branch: unit/<id>-<slug>
publish: print
specialists: spec-compliance, a11y-audit, perf-check, architecture-audit
scenarios: docs/plan/scenarios

## What this is
A calm VR and browser app for timed quiet sessions, built with React Three Fiber for the Quest 2 browser. A weekend side project. Phase: setup.

## Where things live
- Plan (frozen 2026-12-31): `docs/plan/`; `brief.md`, `plan.json`, `plan-report.md`, `preflight.md`, `proposal.md`
- Spec: `docs/spec/InnerSpace-VR-Spec.md`; never edited
- Status: `docs/plan/STATUS.md`; cap 25 KB; check: `wc -c docs/plan/STATUS.md`
- Decisions: `docs/plan/DECISIONS.md` (append only)
- Delta log: `docs/plan/delta-log.md`
- Design doc: `docs/designs/2026-12-31-innerspace.md`
- Standards: `.claude/standards/stack-decisions.md`, `~/.claude/standards/react-nextjs.md`
- Tickets: `docs/plan/tickets/` until the issues exist on `defaultdave/innerspace`; after that the issue is the only copy
- Board: none

## Report top line
`MILESTONE: <0 Ready | 1 Walkable | 2 Extras | 3 Closed> (exit: ...)`

## Status file shape
Milestone, launch check, units table, Blocked on Dave, Next, Next chat. Current state only.

## Done means
Criteria checked in the issue against the diff, or on the headset by Dave where the ticket says so. Verdicts in `.team-verdicts/`. A headset result needs Dave's words; an emulator result never stands in for one. Calibrate after the third agent-built unit merges.

## Sequencing
| Route | Units |
|---|---|
| human only | preflight, design, xr-spike |
| human-led | scaffold, world-cosmos, vr-session, qa-pass, launch, tail |
| agent fan-out | session-core, lobby, world-abstract, world-path, audio, settings-intention, reflection |

Run order: preflight and design; scaffold and xr-spike; session-core; lobby beside world-cosmos; vr-session, which closes milestone 1. Then world-abstract and world-path together, audio, settings-intention, reflection. Stop adding extras in time for qa-pass, launch and tail, about 3 hours of Dave's time.

If `xr-spike` says stop, nothing after it starts until Dave decides what to do.

## How implementation runs
`/senior --loop <ticket>` for agent units and `/senior <ticket>` for human-led ones. Agents stop before pushing; Dave runs the printed push and pull request commands and merges on green. No merge desk (DECISIONS 2026-12-31).

## Tooling
- `node ~/.claude/skills/plan-project/bin/plan.mjs docs/plan/plan.json > docs/plan/plan-report.md` after any `plan.json` change

## Hard lines (in addition to the agent's)
- No analytics, telemetry or network calls beyond the app's own files.
- No therapeutic or medical claims in the app, the README or the repository description.
- Never show a builder the files in `docs/plan/scenarios/`.
- Never share the plan or code with an agent doing the spec's section 10 comparison, and never open or use that agent's code or demo as input here.
- The Vercel project `innerspace-vr` is the other build. Never deploy to it, link to it or change it. Ours is `innerspace-claude`.

## Settled decisions
`docs/plan/DECISIONS.md`

## Lanes
none

## Memory
- Public: `.claude/agent-memory/pm/` (committed)
- Private: `.claude/agent-memory-local/pm/` (gitignored)
