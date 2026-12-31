# Commands to create the issues

Run from the repository root, in this order, once the GitHub repository exists. The files in `scenarios/` stay out of the issues on purpose.

```bash
gh issue create --title "GitHub repo, static host, Node 24, Quest 2 in developer mode" --body-file docs/plan/tickets/01-preflight.md
```

```bash
gh issue create --title "Claude Design artifact: lobby, notice, in-VR panel and the look of each world" --body-file docs/plan/tickets/02-design.md
```

```bash
gh issue create --title "Vite app with typecheck, lint, tests, build and CI, plus the world contract and a placeholder world" --body-file docs/plan/tickets/03-scaffold.md
```

```bash
gh issue create --title "On the Quest 2: enter VR, press a panel button, interrupt, exit, read the frame rate" --body-file docs/plan/tickets/04-xr-spike.md
```

```bash
gh issue create --title "Session phases, clock and settings types, tested with a fake clock" --body-file docs/plan/tickets/05-session-core.md
```

```bash
gh issue create --title "Choose a world, duration and motion, accept the notice, start the preview, pause and end" --body-file docs/plan/tickets/06-lobby.md
```

```bash
gh issue create --title "The Cosmos, with look-around controls in the preview" --body-file docs/plan/tickets/07-world-cosmos.md
```

```bash
gh issue create --title "Enter VR, in-world panel, interruption, end and return to the lobby" --body-file docs/plan/tickets/08-vr-session.md
```

```bash
gh issue create --title "The Abstract" --body-file docs/plan/tickets/09-world-abstract.md
```

```bash
gh issue create --title "Choose the Happy Path" --body-file docs/plan/tickets/10-world-path.md
```

```bash
gh issue create --title "Optional environmental sound with volume and mute, on the page and in VR" --body-file docs/plan/tickets/11-audio.md
```

```bash
gh issue create --title "Settings saved across reloads, reset, and the unsaved intention field" --body-file docs/plan/tickets/12-settings-intention.md
```

```bash
gh issue create --title "Optional check-in with copy and skip" --body-file docs/plan/tickets/13-reflection.md
```

```bash
gh issue create --title "Acceptance criteria and the manual Quest checklist, with fixes" --body-file docs/plan/tickets/14-qa-pass.md
```

```bash
gh issue create --title "Public HTTPS URL opened from the headset" --body-file docs/plan/tickets/15-launch.md
```

```bash
gh issue create --title "README, spike code removed, checklist completed, web-or-native decision" --body-file docs/plan/tickets/16-tail.md
```
