# Stack Decisions

Project copy for InnerSpace, filled by `plan-project` on 2026-12-31. `senior` and `review` read this file; a blank cell means the default in `~/.claude/standards/react-nextjs.md` applies. Versions were read from the npm registry on 2026-12-31 and are pinned at scaffold.

## Stack

| Item | This project |
|---|---|
| Framework and version | Vite 8 single-page app (8.4.6), no Next.js. Three.js 0.188 with `@react-three/fiber` 9.8 and `@react-three/xr` 6.6 |
| React version | 19.3. `@react-three/fiber` 9.8.2 requires React below 19.4, so do not float it |
| TypeScript | 6.0.3, strict. typescript-eslint 8.79 accepts TypeScript below 6.1, so not the current 7.1 |
| Package manager (SET-14, SET-16) | pnpm, pinned with `packageManager` |
| Node version (`engines`) | 24. Vitest 5.1 accepts 22.12+, 24 or 26+, and not the 25.2.1 now on the Mac |
| Hosting and deploy target | Vercel, as a new project named `innerspace-claude`. Never `innerspace-vr`, which is a separate build |
| Backend contract (REST, GraphQL, RPC) and who owns it | None |
| Web only, or web and mobile | Web only: Quest browser, desktop and mobile browsers |
| Analytics, monitoring, and feature-flag vendors (each gets a wrapper, ARCH-8) | None. The spec forbids telemetry |
| Design system or component library | None. Tokens come from the signed-off Claude Design artifact |

## Decisions

| Rule | Decide | Default | This project |
|---|---|---|---|
| SET-1 | Where project files live: outside `app/`, colocated in route folders, or split by feature | Outside `app/`, under `src/` | Under `src/`, starting from the split suggested in section 7 of the spec |
| SET-2 | The feature count past which code is grouped by feature | A handful | |
| SET-6 | `exactOptionalPropertyTypes` on or off | Decide at setup | On |
| SET-8 | typescript-eslint set: `recommended`, `strict`, or a type-checked set | `recommended` | |
| SET-11 | Formatter | Prettier | |
| SET-21 | Unused-code tool | Knip | |
| SET-22 | Route and page-prop types from `next typegen` | On | Not applicable, no Next.js |
| DATA-4 | Schema library | Zod | None. Saved settings are the only outside data; a small typed parser covers them |
| DATA-10 | Caching model: `cacheComponents: true` with `'use cache'`, or `force-cache` with `revalidate` | Decide before the first cached fetch | Not applicable, no data fetching |
| DATA-13 | Client-side data library | None until components share a browser cache | |
| FORM-6 | Which interactions get optimistic UI | Decide per interaction | None |
| FORM-8 | Which requests can be retried, and so carry an idempotency key | Decide per write endpoint | None, there are no requests |
| STATE-11 | Reducers for state that handlers update together | On | On. The session lifecycle is a plain reducer with an injected clock, outside React and Three.js |
| STATE-14 | React Compiler on or off | Decide at setup | Off. Scene code writes to refs inside the frame loop |
| TEST-2 | Unit and component test runner | Vitest (Jest stays in a repo that already has it) | |
| TEST-5 | Network mocking: MSW or stubbed `fetch` | Decide at setup | None, there are no requests |
| TEST-16 | Mutation check on agent-written tests: by hand or with a tool | By hand | |
| UI-2 | Styling system: CSS Modules or Tailwind | CSS Modules beside the component | |
| PERF-6 | Bundle analyzer | Decide before the first dependency review | Open |
| PERF-7 | Hand memoization | Follows STATE-14: none in new code when the compiler is on | Only where a render reaches the canvas |
| SEC-10 | Content Security Policy | Report-only first | Decided with the host in preflight |

## Departures

Fixed rules this project cannot follow yet, each with the reason and the condition for removing the exception.

| Rule | Reason | Remove when |
|---|---|---|
| Rules on Server Components, Server Actions and route handlers | Client-only static app with no server | A server is added, which the spec rules out |
