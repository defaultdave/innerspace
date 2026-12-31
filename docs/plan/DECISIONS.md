# Decisions: InnerSpace

Append only. Newest at the bottom.

| Date | Decision | Who | Why |
|---|---|---|---|
| 2026-12-31 | One build, planned and ticketed. The spec's section 10 comparison is a separate thing, and nobody doing it sees this plan or code | Dave | Chosen over planning the comparison itself |
| 2026-12-31 | A side project for one weekend, no deadline, hours unknown | Dave | "Lets see what happens". 12 hours assumed so there is something to measure against |
| 2026-12-31 | First milestone: lobby, one world, a timed session and exit, in preview and through Enter VR | Dave | Tests the riskiest part early |
| 2026-12-31 | Design comes before code, as a Claude Design artifact | Dave | No designs supplied |
| 2026-12-31 | The plan is committed with the repository | Dave | No commercial terms in it |
| 2026-12-31 | Outcome confirmed "for a starter". See how far the web goes, then consider a stronger 3D tool | Dave | Session rules stay free of Three.js so they could move |
| 2026-12-31 | Target headset is Dave's Quest 2 | Dave | It is the headset on hand |
| 2026-12-31 | Scope: finish the milestone, then worlds, sound, settings, reflection, until the weekend ends | Dave | The full plan is about 15 hours against 12 assumed |
| 2026-12-31 | First world: The Cosmos | Dave | Needs the least geometry |
| 2026-12-31 | No automated merge setup. Dave merges each pull request once its checks pass | Dave | Too much setup for a weekend. A departure from `plan-project`, which adds a `merge-desk` unit |
| 2026-12-31 | The repository is public | Dave | "public is fine". Required checks are free on public repositories |
| 2026-12-31 | The Vercel project `innerspace-vr` is off limits | Dave | It holds a separate build of the same spec, made with ChatGPT |
| 2026-12-31 | Our Vercel project will be named `innerspace-claude` | PM, can be changed | Keeps the two builds easy to tell apart |
| 2026-12-31 | Design signed off: lobby B and the low tray | Dave | |
| 2026-12-31 | No GitHub issues. Build a working demo straight away | Dave | "Just go for it" |
| 2026-12-31 | The in-VR tray is hand-made from flat panels, not a UI library | Built during the demo | Few controls, no extra dependency |
| 2026-12-31 | The Cosmos and the Happy Path carry the person along a trail, past animals and aliens | Dave | Overrides the spec's rule against automatic travel for these two worlds |
| 2026-12-31 | Travel is a third motion setting and the default. Gentle and Still stay in place, and a system request for reduced motion starts on Still | Built with the change, can be reversed | Steady movement can make some people queasy in VR, so it has to be easy to turn off |
| 2026-12-31 | Travel speed and smoothness are good as they are | Dave | "Slow but smooth" |
| 2026-12-31 | Fewer aliens, no speech bubble, and a short glance instead of watching the whole way | Dave | Being stared at was too much |
| 2026-12-31 | Kaleidoscope is a fourth world inside InnerSpace, from its own brief | Dave | "Create it as a fourth world" |
| 2026-12-31 | Kaleidoscope has its own VR panel, pointers and music. The other worlds keep theirs | Built with the world, can be changed | Its brief asks for a full panel, a complete Hide and B to recenter, which the shared tray does not do |
