# Plan report: InnerSpace

Recorded 2026-12-31. Durations are working days; a week is 5.

## Checks

- The lead's own time is 0.5 weeks at 30 hours a week, over the appetite of 0.4 weeks. Cut units, give owned units to other people, or raise the hours.

## Units

| Unit | Kind | C | U | Depends on | o / m / p | Expected | Start | Finish | Float | On path | Route |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `preflight` | preflight | 1 | 2 | none | 0.1 / 0.15 / 0.3 days | 0.2 | 0.0 | 0.2 | 0.0 | yes | human only |
| `design` | build | 2 | 2 | none | 0.15 / 0.3 / 0.6 days | 0.3 | 0.0 | 0.3 | 0.1 | no | human only |
| `scaffold` | build | 1 | 2 | preflight | 0.1 / 0.15 / 0.25 days | 0.2 | 0.2 | 0.3 | 0.1 | no | human-led |
| `xr-spike` | spike | 2 | 3 | preflight | 0.1 / 0.2 / 0.5 days | 0.2 | 0.2 | 0.4 | 0.0 | yes | human only |
| `session-core` | build | 2 | 1 | scaffold | 1 / 1 / 2 rounds, 10 min | 0.1 | 0.3 | 0.4 | 0.1 | no | agent fan-out |
| `lobby` | build | 2 | 1 | design, session-core | 1 / 2 / 4 rounds, 30 min | 0.2 + 0.1 | 0.4 | 0.7 | 0.1 | no | agent fan-out |
| `world-cosmos` | build | 3 | 2 | design, scaffold, xr-spike | 0.15 / 0.3 / 0.6 days | 0.3 + 0.1 | 0.4 | 0.8 | 0.0 | yes | human-led |
| `vr-session` | build | 3 | 2 | xr-spike, lobby, world-cosmos | 0.15 / 0.3 / 0.7 days | 0.3 + 0.1 | 0.8 | 1.2 | 0.0 | yes | human-led |
| `world-abstract` | build | 2 | 1 | world-cosmos | 1 / 2 / 4 rounds, 30 min | 0.2 | 0.8 | 1.0 | 0.2 | no | agent fan-out |
| `world-path` | build | 2 | 1 | world-cosmos | 1 / 2 / 5 rounds, 30 min | 0.2 | 0.8 | 1.0 | 0.2 | no | agent fan-out |
| `audio` | build | 2 | 1 | lobby | 1 / 2 / 3 rounds, 20 min | 0.2 | 0.7 | 0.9 | 0.3 | no | agent fan-out |
| `settings-intention` | build | 1 | 1 | lobby | 1 / 1 / 2 rounds, 10 min | 0.1 | 0.7 | 0.8 | 0.3 | no | agent fan-out |
| `reflection` | build | 1 | 1 | lobby | 1 / 1 / 2 rounds, 10 min | 0.1 | 0.7 | 0.8 | 0.3 | no | agent fan-out |
| `qa-pass` | qa | 2 | 2 | vr-session, world-abstract, world-path, audio, settings-intention, reflection | 0.1 / 0.25 / 0.5 days | 0.3 + 0.1 | 1.2 | 1.5 | 0.0 | yes | human-led |
| `launch` | launch | 1 | 2 | qa-pass | 0.05 / 0.05 / 0.15 days | 0.1 | 1.5 | 1.5 | 0.0 | yes | human-led |
| `tail` | tail | 1 | 1 | launch | 0.05 / 0.1 / 0.2 days | 0.1 | 1.5 | 1.7 | 0.0 | yes | human-led |

## Critical path

`preflight -> xr-spike -> world-cosmos -> vr-session -> qa-pass -> launch -> tail`

Expected 1.7 days (0.3 weeks). Range 1.3 to 2.0 days (0.3 to 0.4 weeks) at two standard deviations, which assumes the unit estimates are independent.
Every unit at its optimistic figure: 0.9 days. Every unit at its pessimistic figure: 3.1 days.
A join buffer of 0.1 days is added to each unit with two or more dependencies.

## Off the path

| Unit | Float (days) | Route |
| --- | --- | --- |
| `design` | 0.1 | human only |
| `scaffold` | 0.1 | human-led |
| `session-core` | 0.1 | agent fan-out |
| `lobby` | 0.1 | agent fan-out |
| `world-abstract` | 0.2 | agent fan-out |
| `world-path` | 0.2 | agent fan-out |
| `audio` | 0.3 | agent fan-out |
| `settings-intention` | 0.3 | agent fan-out |
| `reflection` | 0.3 | agent fan-out |

## Execution model

| Route | Units | Days |
| --- | --- | --- |
| human only | `preflight`, `design`, `xr-spike` | 0.7 |
| human-led | `scaffold`, `world-cosmos`, `vr-session`, `qa-pass`, `launch`, `tail` | 1.4 |
| agent fan-out | `session-core`, `lobby`, `world-abstract`, `world-path`, `audio`, `settings-intention`, `reflection` | 1.3 |

## Staffing

| Staffing | Duration | What binds it |
| --- | --- | --- |
| 1 engineer, no fan-out | 0.7 weeks (3.4 days) | Everything runs serially |
| 1 engineer + agent fan-out | 0.5 weeks (2.6 days) | Engineer capacity: owned units and review of agent work |
| 2 engineers + agent fan-out | 0.3 weeks (1.8 days) | Engineer capacity: owned units and review of agent work |
| 3 engineers + agent fan-out | 0.3 weeks (1.7 days) | The critical path: this is the floor |
| 4 engineers + agent fan-out | 0.3 weeks (1.7 days) | No further gain: the path is saturated |

Agent-built units estimated in rounds take 0.1 days a round, and an engineer for their owner minutes at the end, at 6 focus hours a day. The no-fan-out row prices them at that agent time, so it understates a team working without agents.

## Owner time

The plan needs 15 hours of a person's time: 13 on units a person owns, at 6 focus hours a day, and 2 on agent-built units.
At 30 hours a week from one lead, that is 0.5 weeks, against a floor of 0.3 weeks.
The lead's hours, not the graph, set the date, unless other people take owned units.
Rounds per unit, owner minutes, owner hours a week and the review fraction are assumptions until the delta log measures them after the third agent-built merge.

## Appetite and first milestone

Appetite: 0.4 weeks. Floor 0.3 weeks; the lead's own time 0.5 weeks. The plan does not fit: cut or park units before the build starts.
Lobby, The Cosmos, a timed session and exit, in preview and on the Quest 2: 8 units with their prerequisites (`preflight`, `design`, `scaffold`, `xr-spike`, `session-core`, `lobby`, `world-cosmos`, `vr-session`). Floor 0.2 weeks; the lead's own time 0.4 weeks at 30 hours a week.

## Cross-check

Serial total: 3.4 days over 16 units, 0.2 days per unit.
- davidfleming.me portfolio, Nov 2026: the 18 units with a recorded actual: 0.2 days per unit predicts 3.4 days. This plan is 1.01 times that.
- Ramble demo marketplace, Oct to Nov 2026: 36 units with a recorded actual: 0.5 days per unit predicts 8.7 days. This plan is 0.39 times that.

## The sentence

> Critical path is GitHub repo, static host, Node 24, Quest 2 in developer mode, On the Quest 2: enter VR, press a panel button, interrupt, exit, read the frame rate, The Cosmos, with look-around controls in the preview, Enter VR, in-world panel, interruption, end and return to the lobby, Acceptance criteria and the manual Quest checklist, with fixes, Public HTTPS URL opened from the headset and README, spike code removed, checklist completed, web-or-native decision: about 0.3 weeks, range 0.3 to 0.4. Claude Design artifact: lobby, notice, in-VR panel and the look of each world, Vite app with typecheck, lint, tests, build and CI, plus the world contract and a placeholder world, Session phases, clock and settings types, tested with a fake clock, Choose a world, duration and motion, accept the notice, start the preview, pause and end, The Abstract, Choose the Happy Path, Optional environmental sound with volume and mute, on the page and in VR, Settings saved across reloads, reset, and the unsaved intention field and Optional check-in with copy and skip are off it. One engineer with no fan-out is 0.7 weeks serial. The floor is 0.3 weeks, reached with 3 engineers + agent fan-out; more people add nothing. At 30 hours a week, the lead's own time is 0.5 weeks. The first walkable milestone, Lobby, The Cosmos, a timed session and exit, in preview and on the Quest 2, has a floor of 0.2 weeks.

## Graph

```mermaid
graph LR
  u_preflight["GitHub repo, static host, Node 24, Quest 2 in developer mode"]
  u_design["Claude Design artifact: lobby, notice, in-VR panel and the look of each world"]
  u_scaffold["Vite app with typecheck, lint, tests, build and CI, plus the world contract and a placeholder world"]
  u_xr_spike["On the Quest 2: enter VR, press a panel button, interrupt, exit, read the frame rate"]
  u_session_core["Session phases, clock and settings types, tested with a fake clock"]
  u_lobby["Choose a world, duration and motion, accept the notice, start the preview, pause and end"]
  u_world_cosmos["The Cosmos, with look-around controls in the preview"]
  u_vr_session["Enter VR, in-world panel, interruption, end and return to the lobby"]
  u_world_abstract["The Abstract"]
  u_world_path["Choose the Happy Path"]
  u_audio["Optional environmental sound with volume and mute, on the page and in VR"]
  u_settings_intention["Settings saved across reloads, reset, and the unsaved intention field"]
  u_reflection["Optional check-in with copy and skip"]
  u_qa_pass["Acceptance criteria and the manual Quest checklist, with fixes"]
  u_launch["Public HTTPS URL opened from the headset"]
  u_tail["README, spike code removed, checklist completed, web-or-native decision"]
  u_preflight --> u_scaffold
  u_preflight --> u_xr_spike
  u_scaffold --> u_session_core
  u_design --> u_lobby
  u_session_core --> u_lobby
  u_design --> u_world_cosmos
  u_scaffold --> u_world_cosmos
  u_xr_spike --> u_world_cosmos
  u_xr_spike --> u_vr_session
  u_lobby --> u_vr_session
  u_world_cosmos --> u_vr_session
  u_world_cosmos --> u_world_abstract
  u_world_cosmos --> u_world_path
  u_lobby --> u_audio
  u_lobby --> u_settings_intention
  u_lobby --> u_reflection
  u_vr_session --> u_qa_pass
  u_world_abstract --> u_qa_pass
  u_world_path --> u_qa_pass
  u_audio --> u_qa_pass
  u_settings_intention --> u_qa_pass
  u_reflection --> u_qa_pass
  u_qa_pass --> u_launch
  u_launch --> u_tail
  classDef critical fill:#c4622d,stroke:#c4622d,color:#ffffff
  classDef fanout fill:#2d6a6b,stroke:#2d6a6b,color:#ffffff
  class u_preflight,u_xr_spike,u_world_cosmos,u_vr_session,u_qa_pass,u_launch,u_tail critical
  class u_session_core,u_lobby,u_world_abstract,u_world_path,u_audio,u_settings_intention,u_reflection fanout
```
