# STATUS: InnerSpace

Current state only. History is in `DECISIONS.md` and `delta-log.md`. Updated 2026-12-31 by pm.

MILESTONE: 0 Ready (exit: design signed off, and a test page running in VR on the Quest 2)

## Launch check, 2026-12-31: not passed

No unit goes to an agent until every row is met.

| Check | State |
|---|---|
| Build, lint, typecheck and test scripts exist and CI runs them | Not yet: `scaffold` makes them |
| Stack decisions filled | Yes. A few rows are blank on purpose, so the default applies |
| Every agent unit has criteria, scope globs and no open question | Yes. `lobby` and the worlds also need the design signed off |
| Estimate of record written | Yes |
| Each review round leaves a record, and owner time has a source | Verdict files in `.team-verdicts/`; Dave's time from message timestamps, plus headset time when asked at the end of a sitting |
| Preflight closed | No: in progress |

## Units

| Unit | State | Route | Round | Issue | PR | Owner | Note |
|---|---|---|---|---|---|---|---|
| `preflight` | in progress | human only | | | | Dave | Node and GitHub repository done; headset is next; host and branch rules wait for `scaffold` |
| `design` | todo | human only | | | | Dave | Can start now, no dependencies |
| `scaffold` | todo | human-led | | | | | after `preflight` |
| `xr-spike` | todo | human only | | | | Dave | after `preflight`; needs the headset |
| `session-core` | todo | agent fan-out | | | | | after `scaffold` |
| `lobby` | todo | agent fan-out | | | | | after `design`, `session-core` |
| `world-cosmos` | todo | human-led | | | | | after `design`, `scaffold`, `xr-spike` |
| `vr-session` | todo | human-led | | | | | closes milestone 1 |
| `world-abstract` | todo | agent fan-out | | | | | extra 1, after `vr-session` |
| `world-path` | todo | agent fan-out | | | | | extra 2, beside `world-abstract` |
| `audio` | todo | agent fan-out | | | | | extra 3 |
| `settings-intention` | todo | agent fan-out | | | | | extra 4 |
| `reflection` | todo | agent fan-out | | | | | extra 5; shares `App.tsx` with `audio`, so not at the same time |
| `qa-pass` | todo | human-led | | | | | runs on whatever got built |
| `launch` | todo | human-led | | | | | |
| `tail` | todo | human-led | | | | | |

## Blocked on Dave

1. Walk `docs/plan/preflight.md`. Unblocks `scaffold` and `xr-spike`.
2. Start the design in a session and sign it off. Unblocks `lobby` and every world.

## Next

Dave walks `preflight.md`.

## Next chat

- **Before you start:** steps 6 and 7 of `docs/plan/preflight.md`.
- **Run:** `/pm` in a new desktop chat in `~/Workspace/innerspace`.
- **Model and effort:** Sonnet, medium.
- **Prompt:** Read `.claude/pm.md` and `docs/plan/STATUS.md`. The GitHub repository exists. Create the issues from `docs/plan/tickets/CREATE-ISSUES.md`, put their numbers in the status file, then start the `design` unit from `docs/plan/tickets/02-design.md` as a Claude Design artifact and bring me the first options. Done looks like issues numbered and options in front of me. Don't commit.
