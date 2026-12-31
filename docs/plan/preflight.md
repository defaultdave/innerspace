# Preflight: InnerSpace

What has to exist before the first build unit. Closes the `preflight` unit. Expected: about an hour. Dave asked Claude to do steps 1 and 2 (2026-12-31); the other rows are Dave's.

Secrets go from the provider straight to where they live. Never paste one into a chat, a ticket or this file. This project should need none.

## Do these in order

**1. Node 24.** The Mac has Node 25.2.1, which the current Vitest does not support. `pnpm-workspace.yaml` pins Node 24.24.0 for this project, and pnpm downloads it and uses it for everything run through pnpm. A bare `node` command is still 25. Homebrew was tried first and dropped: it would have upgraded 13 shared libraries, some of which the existing Node 25 uses.

Done 2026-12-31. `pnpm exec node -v` prints 24.24.0 in the repository once `scaffold` adds a `package.json`.

**2. Repository.** Done 2026-12-31: https://github.com/defaultdave/innerspace. The commands are kept as a record. Public, as the usual setup does, because rulesets are free on public repositories. Public also means anyone, including an agent in the spec's section 10 comparison, could read the plan. Use `--private` instead if that matters, and skip step 4.

```bash
cd ~/Workspace/innerspace && git init -b main
```

```bash
cd ~/Workspace/innerspace && git add -A && git status --short
```

```bash
cd ~/Workspace/innerspace && git commit -m "Plan InnerSpace"
```

```bash
cd ~/Workspace/innerspace && gh repo create defaultdave/innerspace --public --source . --remote origin --push
```

**3. Merge settings.** Done 2026-12-31.

```bash
gh repo edit defaultdave/innerspace --enable-squash-merge --enable-merge-commit=false --enable-rebase-merge=false --delete-branch-on-merge
```

**4. Protect `main`.** Do this after `scaffold` merges, because a required check that has never run blocks every pull request. In the repository's Settings, Rules: require a pull request, require the CI check, block force pushes and deletion.

**5. Host.** In Vercel, import `defaultdave/innerspace` as a **new** project named `innerspace-claude` after `scaffold` merges, with the Vite preset. The existing Vercel project `innerspace-vr` is a separate build of the same spec: never deploy to it, link to it, rename it or change its settings. Before any Vercel command, check that `.vercel/project.json` does not point at it. Leave Web Analytics and Speed Insights off, because the spec forbids telemetry. Then check whether preview addresses ask for a Vercel sign-in; if they do, test on the headset over the cable or on the production address.

**6. Headset.** Update the Quest 2 and its browser. Turn on developer mode for it in the Meta Horizon phone app, connect it by USB, and accept the prompt inside the headset. `adb` is already on the Mac.

```bash
adb devices
```

The headset should be listed as `device`, not `unauthorized`.

**7. Mac to headset.** Meta documents this route: it lets the headset open the Mac's local server as `localhost`. The port is Vite's default.

```bash
adb reverse tcp:5173 tcp:5173
```

Serve anything on that port, open `http://localhost:5173` in the Quest browser, and use `chrome://inspect/#devices` in Chrome on the Mac to see its console.

## Services

| Service | Account (whose) | Plan or tier | Caps that bite on this tier | Workaround when a cap is hit | Secrets it issues | Where each secret lives | Done |
|---|---|---|---|---|---|---|---|
| GitHub | defaultdave | Free | Rulesets on private personal repositories need a paid plan | Keep it public, or merge only on green by habit | None for this project | n/a | [ ] |
| Vercel | Dave's | Hobby, for non-commercial use | 100 deployments a day, from the earlier projects' setup notes | Turn previews off for unit branches | None | n/a | [ ] |
| Meta developer account | Dave's | Free | None known | n/a | None | n/a | [ ] |
| Claude Design artifact | Dave's | n/a | None known | n/a | None | n/a | [ ] |

## Environments

| Environment | URL | Database or branch | Who can see it | Done |
|---|---|---|---|---|
| Local | `http://localhost:5173`, also from the headset over USB | none | Dave | [ ] |
| Preview | One per pull request, from Vercel | the branch | May need a Vercel sign-in | [ ] |
| Production | Vercel address for `innerspace-claude`, never `innerspace-vr` | `main` | Anyone | [ ] |

## Repository rules

| Rule | Setting | Done |
|---|---|---|
| Default branch protected | After `scaffold` | [ ] |
| Required checks | One CI job running `pnpm check` (typecheck, lint, test, build) | [ ] |
| Who can merge, and how | Dave, by squash, once checks pass. No automated merging (decided 2026-12-31) | [ ] |
| Who can deploy to production | Merging to `main` deploys | [ ] |

## Agent access

| Need | Setting | Tested by | Done |
|---|---|---|---|
| Package registry | Agents reach `registry.npmjs.org`; the npm cache in the home folder is not writable from the sandbox, so use a temporary cache or pnpm's store in an allowed folder | `scaffold` | [ ] |
| Node 24 | Run everything through pnpm, which supplies Node 24 | `pnpm exec node -v` prints 24 | [ ] |
| Browser for end-to-end checks | Playwright's Chromium | `scaffold` | [ ] |
| Headset | Not available to agents. Every headset check is Dave's | n/a | [ ] |

## Dry run

| Date | Walked by | Rows that failed or were unclear | Fixed |
|---|---|---|---|
| 2026-12-31 | PM, on paper only | Rulesets and hosting cannot be finished before `scaffold` exists; moved to after its merge | Yes |
