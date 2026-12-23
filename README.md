# Campus Desk

A web interface for a campus help desk. A requester reports a problem, an administrator assigns a technician, the technician does the work against SLA deadlines, and the requester accepts the result and rates it.

The project runs without a backend: a demo API with sample data runs in the browser instead. Nothing you enter leaves your browser.

**[Open the live demo](https://zourbek-dzhabagiiev.github.io/campus-desk-en/)** and pick one of the **Demo sign-in** buttons on the sign-in screen.

![Administrator overview](docs/screenshots/overview.jpg)

| Ticket list | Ticket page |
| --- | --- |
| ![Ticket list](docs/screenshots/tickets.jpg) | ![Ticket page](docs/screenshots/ticket.jpg) |

| Reports | Technician’s phone |
| --- | --- |
| ![Reports](docs/screenshots/reports.jpg) | <img src="docs/screenshots/mobile.jpg" alt="Technician’s tickets on a phone" width="240"> |

## Quick start

You need Node.js 22.13+, 24, or 26 and newer.

```bash
git clone https://github.com/zourbek-dzhabagiiev/campus-desk-en.git
```

```bash
cd campus-desk-en
```

```bash
npm ci
```

```bash
npm run dev
```

Open the address Vite prints (usually <http://localhost:5173/>) and pick one of the **Demo sign-in** buttons. No password needed.

Demo data lives in `localStorage` and is regenerated after a day, so ticket deadlines stay current. Uploaded files are kept in memory only: after a page reload, a placeholder is served instead.

## Roles and features

| Role | What they can do |
| --- | --- |
| Requester | Create a ticket with a location, category, and photos; follow its status; discuss it in comments; accept and rate the work, or reopen the ticket |
| Technician | Work through assigned tickets: start, complete, or decline; see response and resolution deadlines; attach photos of the result |
| Administrator | Assign technicians and set priority; use the overview, campus map, and reports with CSV export; approve and block users |

For everyone: dark and light themes, animations you can turn off, a responsive layout for phones, and keyboard navigation. Technicians and administrators also get notifications.

## Tech stack

| Area | Tool |
| --- | --- |
| UI | React 19 |
| Language | TypeScript (`strict`, `noUncheckedIndexedAccess`), no `any` |
| Routing | React Router with hash URLs such as `#/tickets` |
| Server data | TanStack Query |
| Build | Vite |
| Quality | ESLint, Prettier, Vitest |

## Architecture and key decisions

The code follows [Feature-Sliced Design 2.1](https://fsd.how): a module imports only from the layers below it.

```
app → pages → features → entities → shared
```

- **React instead of HTML built from strings.** JSX escapes values by default, and the UI updates without manual re-rendering or focus restoration.
- **Business rules are separate from the UI.** Role permissions, the table of ticket actions, and SLA calculations are pure functions in `src/entities`. Screens, the demo server, and tests all use them.
- **The demo replaces only the transport.** `src/shared/api/transport.ts` calls either `fetch` or the demo server from `src/app/demo`, which the entry point plugs in. The client, tokens, and requests are the same in both modes, and the demo code is a separate chunk loaded only when needed.
- **Server state lives in TanStack Query.** Caching, retries, and invalidation aren’t written by hand.
- **Hash routes.** The static build works from any folder on any host, with no rewrite rules.
- **No UI kit.** Dialogs, menus, and tabs are written in the project, and the styles are in `src/app/styles/desk.css`.
- **A network failure doesn’t end the session.** Tokens are erased only when the server rejects them. If the connection drops, the app offers to retry.

## Project structure

```
src/
  app/          entry point, router, providers, app shell, styles, demo server
  pages/        sections: auth, overview, tickets, ticket page, new ticket, map,
                notifications, profile, reports, users
  features/     ticket-actions: ticket actions shared by several sections
  entities/     ticket (model, deadlines, permissions, queries) and user (roles, directory)
  shared/       UI kit, API client, session, reference data, hooks, utilities
public/assets/  font, background, icons
```

Inside a slice, code is split into `ui`, `model`, `api`, and `lib` segments. Boundary rules:

- a slice is accessible from outside only through its `index.ts`, and paths inside a slice are relative;
- slices of the same layer don’t import each other; an entity takes from another entity only what it exposes through `@x`;
- new code starts in `pages` and moves down once several sections use it.

ESLint enforces the import rules (`eslint.boundaries.js`).

To add a screen: create a slice in `src/pages`, describe the route and its access rules in `src/app/routes/table.ts`, connect the component in `src/app/routes/router.tsx`, and, if needed, add a menu item in `src/app/layout/nav.ts`. A new demo endpoint goes into `src/app/demo/routes.ts`.

## Scripts and tests

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build into `dist/` |
| `npm run preview` | Preview the built `dist/` |
| `npm run typecheck` | Type-check |
| `npm run lint` | Run ESLint |
| `npm run format` / `format:check` | Run Prettier: fix or only check |
| `npm test` | Run Vitest |

The tests cover logic rather than layout: permissions, actions, SLA, formatting, the HTTP client, session restoration, and demo server scenarios for each role. There are no browser E2E tests. CI (`.github/workflows/ci.yml`) runs the type check, linter, format check, tests, and build.

## Deployment

`npm run build` produces a static site with relative paths in `dist/`. Any static host can serve it: GitHub Pages, Netlify, Nginx. No rewrite rules are needed.

By default, the build runs in demo mode.

### Connecting your own API

Set the address at build time, either a full URL or a path on the same domain:

```bash
VITE_API_URL=https://api.example.com/api/v1 npm run build
```

With this variable set, demo mode and the demo sign-in buttons are off.

During development you can change the address without rebuilding: `http://localhost:5173/?api=http://localhost:8000/api/v1`. For security, the parameter works only when both the app and the new API are on localhost; `?api=default` resets it. Any change of address erases the saved tokens, so they never reach a different server.

## License

The code is [MIT](LICENSE) licensed. The Golos Text font is distributed under the SIL Open Font License, and the icons come from Lucide (ISC).
