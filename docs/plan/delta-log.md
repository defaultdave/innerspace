# Delta Log: InnerSpace

## Estimate of record

Recorded 2026-12-31, before the first commit. These rows stay as written; a revision is a new dated row under Re-estimates.

| Unit | Route | o | m | p | In | Owner min | Expected (days) |
|---|---|---|---|---|---|---|---|
| `preflight` | human only | 0.1 | 0.15 | 0.3 | days |  | 0.17 |
| `design` | human only | 0.15 | 0.3 | 0.6 | days |  | 0.32 |
| `scaffold` | human-led | 0.1 | 0.15 | 0.25 | days |  | 0.16 |
| `xr-spike` | human only | 0.1 | 0.2 | 0.5 | days |  | 0.23 |
| `session-core` | agent fan-out | 1 | 1 | 2 | rounds | 10 | 0.12 |
| `lobby` | agent fan-out | 1 | 2 | 4 | rounds | 30 | 0.22 |
| `world-cosmos` | human-led | 0.15 | 0.3 | 0.6 | days |  | 0.32 |
| `vr-session` | human-led | 0.15 | 0.3 | 0.7 | days |  | 0.34 |
| `world-abstract` | agent fan-out | 1 | 2 | 4 | rounds | 30 | 0.22 |
| `world-path` | agent fan-out | 1 | 2 | 5 | rounds | 30 | 0.23 |
| `audio` | agent fan-out | 1 | 2 | 3 | rounds | 20 | 0.20 |
| `settings-intention` | agent fan-out | 1 | 1 | 2 | rounds | 10 | 0.12 |
| `reflection` | agent fan-out | 1 | 1 | 2 | rounds | 10 | 0.12 |
| `qa-pass` | human-led | 0.1 | 0.25 | 0.5 | days |  | 0.27 |
| `launch` | human-led | 0.05 | 0.05 | 0.15 | days |  | 0.07 |
| `tail` | human-led | 0.05 | 0.1 | 0.2 | days |  | 0.11 |

- Critical path: `preflight -> xr-spike -> world-cosmos -> vr-session -> qa-pass -> launch -> tail`
- Range on the path: 0.3 to 0.4 weeks (1.3 to 2.0 days, expected 1.7)
- Staffing chosen: 1 engineer + agent fan-out, 2.6 days
- Owner time: 15 hours for everything, about 10.5 for the first milestone, against 12 assumed for the weekend. Dave's hours are unknown ("lets see what happens"), so 12 is a placeholder for measuring against
- Assumed: 0.1 days a round, the portfolio project's measured figure; 30 owner hours a week, which is 12 across a two-day weekend; join buffer 0.05 days
- Scope call: the milestone first, then worlds, sound, settings and reflection in that order until the weekend ends
- Reference class: the portfolio project's 18 closed units predict 3.4 to 3.5 serial days, about the same as this plan. It was ordinary web work, so it says little about the VR and world units
- Changed before this record: `scaffold` raised from 0.05 / 0.1 / 0.2 to 0.1 / 0.15 / 0.25 days, because the world contract moved into it

## Actuals

One row as each unit closes. Rounds come from the unit's check runs or verdict files, fails included; owner minutes from the owner's message timestamps. Leave a cell blank only when its source is missing, and say which.

| Unit | Started | Finished | Actual (days) | Expected (days) | Rounds | Owner min | Delta | Why |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |

## Calibration

Once, after the third agent-built unit merges. Set the medians below into `plan.json`, set `assumptions.calibrated`, run the script, and add the result as a Re-estimate row.

| Date | Units measured | Median rounds | Median days a round | Median owner min | Owner hours a week (so far) | New path range | New owner-time weeks |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

## Measures

One row a week. Targets are starting points for an agent-built project; set the project's own at the launch check.

| Week of | Owner hours | Orchestrator share of cost (Opus share) | Rounds per unit, median / p90 | Defects after merge per merged PR (found by eye) | Owner queue: open / oldest (days) | Starting context / status file size | Repeated corrections |
|---|---|---|---|---|---|---|---|
| Target | at or under the plan's hours | under 30% (Opus only in design chats) | 1 / 2 | under 1 (0) | 5 / 3 | under 50K / under 25 KB | 0 |
| | | | | | | | |

How each is collected:
- **Owner hours:** the owner's message timestamps across the project's transcripts, summed by gap or counted by distinct hour.
- **Cost shares:** `~/.claude/bin/token-audit --by agent --project <name>`.
- **Rounds:** check runs or verdict files per unit, fails included.
- **Defects after merge:** audit items filed against merged code, divided by PRs merged that week; separately, defects the owner found by looking.
- **Owner queue:** the board's owner items with an `Owner since` date.
- **Starting context / status file:** the first-call context line from the profiler; `wc -c` on the status file in its publish step.
- **Repeated corrections:** owner messages that repeat a correction already given; any count above 0 becomes a check, not more prose.

## Re-estimates

One row per milestone, after updating `plan.json` and running the script again.

| Date | Milestone | Remaining range (weeks) | Owner-time weeks | What changed |
|---|---|---|---|---|
| | | | | |

## Read-back

Written when the tail unit closes.

- Furthest off, by how much, and why:
- Work that was never on the plan:
- Measured: days a round, owner minutes per agent-built unit, owner hours a week, review fraction for any days-estimated agent units:
- Measures that missed their target, and what changed because of it:
- Change to make to the next plan:
- Reference-class entry for the next plan: `{ "name": "InnerSpace", "units": <count>, "days": <actual serial days> }`
