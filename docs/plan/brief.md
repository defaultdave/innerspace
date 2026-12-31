# Project Brief: InnerSpace

Recorded 2026-12-31 from the InnerSpace VR spec v0.1 (`docs/spec/InnerSpace-VR-Spec.md`, an unedited copy) and Dave's answers in chat the same day. Status: outcome confirmed by Dave 2026-12-31 ("right for a starter"); scope cut to follow the estimate.

## Outcome

Someone with a Quest can open a URL, choose one of three calm worlds, and complete a timed seated session with working pause, mute and exit, with nothing they type leaving the device. (Confirmed 2026-12-31 as the starting outcome.)

Measure: the spec's acceptance criteria AC-01 to AC-12, each marked pass, fail or not verified. AC-05 passes only on a physical Quest.

## Appetite and the first milestone

- Appetite: one weekend, as a side project. Read as Sat 2027-01-02 and Sun 2027-01-03 of the coming weekend (see assumption 1). Scope is cut to fit it; the plan does not grow past it.
- First walkable milestone: lobby, one world, a timed session and exit, in the desktop preview and through Enter VR. Wanted within the weekend; no earlier time was given.
- Discovery conversation: held 2026-12-31 with Dave in chat, first round of questions. Second round answered the same day.

## People

| Role | Who | Decides |
|---|---|---|
| Decision-maker | Dave | Scope, date, budget |
| Day-to-day contact | Dave | |
| Users | Adults seated with a Quest headset; desktop and mobile visitors using the preview | |
| Other teams or vendors touching it | None for this build. Section 10 of the spec offers the same spec to other coding agents; that comparison is outside this plan | |

## Today

- What exists now: the spec. No code, no repository, no designs.
- What hurts, and what triggered this work now: not stated by Dave; the spec describes a personal retreat for quiet reflection.
- System to retire when this ships: none.

## Scope signals

The spec calls all of its MVP required. One weekend may not hold all of it, so this table splits the MVP into what the first milestone needs and what comes in after it. The actual cut is Dave's, made after the estimate.

| Must have (first milestone) | Would like (rest of the spec's MVP, added as the weekend allows) | Will not do (non-goals, from the spec) |
|---|---|---|
| Lobby with scene selection, duration, motion setting, comfort notice, Enter VR and Start Preview | Second and third worlds | Native APK or store publication |
| One world, fully 3D, shared by VR and preview | Environmental sound with volume | AI-generated therapy, voice conversations |
| Session lifecycle and timer independent of rendering, tested with a fake clock | Reflection screen with copy and skip | Multiplayer, backend, accounts, cloud storage |
| Pause, mute and end controls inside VR as well as on the page. Mute has nothing to act on until sound is added | Session intention field | Medical assessment, physiological tracking, clinical or drug integration, therapeutic claims |
| Real WebXR entry, with a clear fallback to preview | Settings saved across reloads, with reset | Analytics or telemetry of any kind |
| Still mode, reduced motion, no flashing, no forced camera movement | Screenshots and the finished acceptance checklist | Paid assets, commercial APIs, streamed audio |
| Keyboard access and visible focus in the lobby | | The Sanctuary world (a stretch in the spec) |
| | | Editing the spec, or sharing this plan or code with agents doing the section 10 comparison |

## Constraints

| Constraint | Value | Fixed or flexible |
|---|---|---|
| Outside date (launch, contract, promise) | None | Fixed |
| People available, and hours per week | Dave, for one weekend, hours unknown ("lets see what happens"). The plan assumes 12 and measures the real figure. Agent sessions for low-uncertainty units | Flexible |
| Stack the client has fixed | React, TypeScript strict, Vite, Three.js with React Three Fiber, `@react-three/xr`, Vitest. The spec calls this the recommended baseline and lets a change be explained | Flexible |
| Compliance, security, privacy | No accounts, telemetry or transmission of what the user types. Intention and reflection text are never saved by default. No clinical claims | Fixed |
| Environments and access needed | An HTTPS address the headset can open; Dave's Quest 2, with a Meta developer account | Fixed |
| Review and sign-off turnaround | Dave, during the weekend | Flexible |

## The client supplies

| Item | By when | Blocks |
|---|---|---|
| Designs | None supplied. A `design` unit produces a Claude Design artifact for Dave to sign off before code | `shell`, every world |
| API access and documentation | Not needed | |
| Content and copy | Not needed; world names and intentions come from the spec | |
| Test accounts and data | Not needed | |
| Quest 2 and Meta developer account | Dave has both | AC-05 and the manual checklist |

Credentials are requested through the client's own channel and never written into this file or the repo.

## Planning bar

- [x] Over two weeks of work for one person. A judgement, not a measurement: the spec's full MVP, built by hand, looks longer than two weeks. The weekend appetite caps what is built, not the size of what was asked for.
- [ ] Over one person, or more than one team touching it
- [ ] An outside date
- [ ] A replacement: an old system to retire

Result: the full plan.

## Assumptions

| # | Assumption | If it is wrong | Owner | Confirm by |
|---|---|---|---|---|
| 1 | "Over the weekend" means Sat 2 and Sun 3 January 2027 | The dates move; the size does not | Dave | Brief sign-off |
| 2 | Agents write most of the code, and Dave decides, reviews and tests on the headset | The weekend holds much less | Dave | Brief sign-off |
| 3 | The current `@react-three/xr` works with the current Three.js on the Quest browser. Its declared peer ranges allow it; nobody has run it here | Pin an older Three.js. A short spike settles it before the build | PM | The spike |
| 4 | Meta's WebXR emulator (`iwer`) is enough for desktop checks of the VR path. It is not proof of headset behaviour | VR checks wait for the headset | PM | The spike |
| 5 | The finished app goes on a static HTTPS host, since the outcome is a URL the headset can open. The spec makes deployment optional | Use local HTTPS instead | Dave | Preflight |

## Open with the client

| # | Question | Blocks unit | Asked on | Answer |
|---|---|---|---|---|
| 1 | Is there a Quest to test on, and which model? | Headset checks, AC-05 | 2026-12-31 | Yes, a Quest 2, and a developer account |
| 2 | How many hours will Dave give it over the weekend? | The estimate and the scope cut | 2026-12-31 | Not sure, see what happens. 12 assumed |
| 3 | Is anything fixed to a date? | The planning bar | 2026-12-31 | No |
| 4 | Is the outcome sentence right? | The plan | 2026-12-31 | Yes, for a starter. The aim is to see how far the web gets, perhaps moving to a stronger 3D tool afterwards |

Assumption added 2026-12-31: a later move to another 3D tool is possible but is not in this plan. The design keeps session rules and world descriptions free of Three.js so they could move, and the plan ends with a web-or-native decision.
