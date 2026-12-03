# Essai Comptes

## Purpose
A throwaway project to try accounts with Better Auth before they enter the
template: sign-up by email with address verification, sign-in and sign-out, a
forgotten password, and a page reserved to signed-in members; then Google and
Microsoft. It is opened by kickoff up to Dependabot only, finished by hand outside
the pipeline, and deleted once the accounts kit is in kickoff.

## Stack
- Runtime: Node.js 26, the version of the CI and of Vercel, pinned in `.nvmrc`
  and in `package.json` (`"engines": { "node": "26.x" }`).
- Package manager: npm. `package-lock.json` is committed: install with `npm ci`,
  never `npm install`, which rewrites it. Adding, removing or upgrading a
  dependency is a change of its own, with its own issue.
- Next.js 16 (App Router, Turbopack, Cache Components), React 19, TypeScript in
  strict mode, Tailwind CSS 4, ESLint with `eslint-config-next`, Vitest with
  React Testing Library and jsdom, Playwright with axe for end-to-end and
  accessibility tests.
- Storage: Postgres on Neon through Drizzle ORM 0.45 and `pg`; PGlite in the tests:
  see Storage.
- Accounts: Better Auth 1.7, email and password, Google and Microsoft, with emails
  sent by Resend: see Accounts.
- Fonts come from the `geist` package and ship with the page. Never
  `next/font/google`: it fetches from Google at build time.
- Next.js has changed since your training data. When `node_modules/` is
  installed, read the matching guide in `node_modules/next/dist/docs/` before
  writing Next.js code: it documents the installed version and reads offline.
  Heed its deprecation notices.

## Layout
| Path | What lives there |
|---|---|
| `app/` | the routes: one folder per segment, with `page.tsx`, `layout.tsx`, `route.ts` |
| `app/**/<feature>/` | a feature's routes, with the components only they use |
| `lib/<feature>/` | a feature's logic and its tests: pure functions, without React or browser APIs |
| `lib/` | helpers shared between features, flat |
| `components/` | React components shared between features |
| `e2e/` | end-to-end and accessibility tests, run by Playwright in a real browser |
| `public/` | static files, served as they are |

A feature folder is imported only by its own feature: by `lib/<feature>/` itself
and by the route folders named `<feature>` under `app/`. What two features need
moves up, flat, into `lib/`. `lib/architecture.test.ts` checks it: the CI fails
otherwise.

## Commands
From the repository root. The CI runs the same commands: a change is done when
they pass there.

| Step | Command |
|---|---|
| Install | `npm ci` |
| Build | `npm run build` — `next build`, which also checks the types and prerenders every page |
| Test | `npm test` — `vitest run`: once, without watching |
| Lint | `npm run lint` — `eslint`; `next lint` no longer exists, and `next build` no longer lints |
| End-to-end and accessibility | `npm run test:e2e` — Playwright, against the production build: run it after `npm run build`; it starts the server itself |
| Run locally | `npm run dev` — never needed to publish; stop it before you finish |

The CI installs, then builds. Tests and lint still run when the build fails, as
long as the install succeeded; the end-to-end and accessibility tests need a
successful build, and the CI installs their browser itself. `next build` also
type-checks test files: a test that does not compile breaks the build.

## Conventions
- A feature's logic lives in `lib/<feature>/` as pure functions, tested next to
  them: valid input, edge cases, invalid input. A page only wires them to the
  interface.
- The interface speaks French. Code, identifiers and file names are in English.
- In French JSX text, the apostrophe is the typographic one (’): the straight
  apostrophe makes the `react/no-unescaped-entities` rule fail.
- Server Components by default. `'use client'` only where state, effects or
  browser APIs are needed, as low in the tree as possible.
- Cache Components is on, so every page is prerendered at build time. Never
  read the clock or randomness during render, not even in a Client Component
  (`Date.now()`, `new Date()`, `Math.random()`, `crypto.randomUUID()`):
  otherwise `next build` fails. Read them in an event handler, or subscribe to
  them with `useSyncExternalStore`, whose server snapshot is a fixed value.
- Browser state — the clock, `localStorage`, `matchMedia` — reaches a component
  through `useSyncExternalStore`, never through a `useEffect` that sets state:
  the `react-hooks/set-state-in-effect` rule fails the lint. Such a hook lives
  next to the components that use it, never in `lib/<feature>/`, which stays
  free of React.
- Request APIs are asynchronous: `await` `params`, `searchParams`, `cookies()`,
  `headers()`.
- `proxy.ts`, not `middleware.ts`. Images through `next/image`.
- Tailwind is configured in CSS, in `app/globals.css`: there is no
  `tailwind.config.js`.
- A date field (`<input type="date">`) adds `appearance-none min-w-0
  [&::-webkit-date-and-time-value]:text-left` to the classes of the other
  fields: Safari on iPhone otherwise draws it wider than its column, and the
  whole page scrolls sideways. It keeps its type and its native picker.
- Imports from the repository root use the `@/` alias.
- Unit tests sit next to what they test: `<name>.test.ts(x)`. Vitest cannot
  render an async Server Component: test the functions it calls.
- Assertions use Vitest matchers: `@testing-library/jest-dom` is not installed,
  so neither `toHaveValue` nor `toBeInTheDocument` is available; read `.value`
  or `.textContent` instead.
- `vitest.config.mts` keeps `globals: true`: without it, Testing Library does
  not clean up the DOM between tests.
- Every page is listed in `e2e/accessibility.spec.ts`: the pull request that
  adds a route adds it there. Axe checks WCAG 2.1 A and AA, contrast included.
- `next.config.ts` keeps `agentRules: false`: this file, not `next dev`, says how
  to work here.

## Storage
Postgres, hosted by Neon and connected through Vercel, with Drizzle ORM 0.45 and the
`pg` driver. Production has its database; the `dev` preview has its own copy, made
from production the first time `dev` deploys, real data included. Tests never reach
Neon: they run on PGlite, a real Postgres inside the test process.

- The schema is `lib/schema.ts`: one exported `pgTable` per table, with its columns,
  keys and indexes (`id: integer().primaryKey().generatedAlwaysAsIdentity()`).
  `lib/db.ts` gives the client, `db()`, created at the first query, and its type,
  `Database`.
- Queries live in `lib/<feature>/`, beside its pure functions, in functions that
  take the database as their first parameter: `export async function addNote(base: Database, text: string)`.
  Routes, Server Actions and Route Handlers pass `db()`; tests pass `await testDb()`.
  Several writes that must succeed or fail together go in one
  `base.transaction(async (tx) => …)`.
- Every page that reads the database renders on request: the component that queries
  calls `await connection()` (from `next/server`) first, inside a `<Suspense>`. The
  build never queries the database; Cache Components prerenders the rest.
- Writes happen on the server only, in Server Actions or Route Handlers, never from
  the browser.
- A schema change comes with its migration: run `npm run db:generate`, offline, and
  commit the SQL and the snapshot it writes in `drizzle/` with the change.
  `lib/migrations.test.ts` fails when the schema has changed without its migration. A
  migration already on `main` is never edited or removed: a further change is a
  further migration.
- Migrations are applied by the Vercel build only (`vercel.json`: the guard, `next
  build`, then `npm run db:migrate`): on the `dev` copy when `dev` deploys, on
  production when the owner advances `production`. Never run `drizzle-kit push`,
  `drizzle-kit migrate`, `npm run db:migrate`, or anything else that writes to a real
  database.
- Every migration works with the version already online, which keeps serving while
  production builds and migrates: add before you use, stop using before you remove.
  Removing or renaming a table or a column, changing a type, or making a column
  required without a default takes two deliveries: first the code that no longer
  needs the old shape, then the migration. Announce it in the issue and in the risks
  of the pull request.
- Deleting or transforming data that people already have is the owner's decision:
  an issue that asks for it says so explicitly, or you stop and ask.
- Tests: `testDb()` from `@/lib/test-db` gives a fresh PGlite database with every
  migration applied; a test file that uses it starts with
  `// @vitest-environment node`. The end-to-end tests run on a fresh PGlite database
  too, served by `scripts/e2e-server.mjs`: tests run in parallel and share it, so
  each one writes data of its own (a random mark in its texts) and never counts rows
  it did not write.
- The database address reaches the code only through `process.env.DATABASE_URL`
  (the application) and `DATABASE_URL_UNPOOLED` (the migrations), set by Vercel. No
  address, password or key in the repository, a test or a `.env` file.
- `vercel.json`, `drizzle.config.ts`, `lib/db.ts`, `lib/test-db.ts` and `scripts/`
  are the project's database setup: a change to them is the owner's decision.

## Accounts
Members sign up with an email address and a password, verify the address through an
email before their first sign-in, and reset a forgotten password through an email.
They can also continue with Google or Microsoft, when the project has their keys.
Better Auth 1.7 runs inside the application, on the project's database; Resend sends
the emails. The interface and the emails address the member with "vous".

- `lib/auth.ts` is the setup: `createAuth()`, and `auth()`, the application's instance.
  Its routes live under `/api/auth` (`app/api/auth/[...all]/route.ts`). The forms call
  them from the browser through `authClient` (`lib/auth-client.ts`), where the rate
  limit applies. Calls made on the server with `auth().api` are not rate limited:
  never use them for sign-in, sign-up or the password forms.
- Google and Microsoft are offered only where the project has their keys in Vercel:
  `providersFromEnv()` (`lib/auth-providers.ts`) names them, and the sign-in and
  sign-up pages show only their buttons (`components/social-sign-in.tsx`). Two return
  addresses are registered with them, production's and the `dev` preview's branch
  address: their answer comes back where the sign-in started, to its own database. A
  sign-in started from any other address is refused by the provider.
- A sign-in by Google or Microsoft creates an account only for an address the provider
  vouches for (Google's verified email, Microsoft's `xms_edov` claim), and joins an
  existing account only if that account's address is verified too (`refusesSignUp`
  and `accountLinking` in `lib/auth.ts`). Failures come back to the sign-in page with
  `?error=`, said in French by `oauthErrorMessage` (`lib/auth-ui.ts`).
- `/privacy` (`app/privacy/page.tsx`), linked at the foot of every page, says what the
  accounts keep, why, who processes it, for how long, and how to reach the owner.
  Google asks for it before signing in the public, and the GDPR asks for it. A change
  to what the site keeps, or to the services that process it, updates this page in
  the same pull request.
- A password is typed in a `PasswordInput` (`components/password-input.tsx`), whose
  eye shows it and hides it again when the form is sent. A form that sets a password
  asks for it twice, and compares the two before sending anything.
- A page reads the signed-in member with `currentUser(back)` from `@/lib/current-user`,
  inside a `<Suspense>`: without a valid session, the visitor goes to the sign-in page,
  then back to `back`. A Server Action calls it too before it reads or writes a
  member's data. A new reserved path is also listed in the `matcher` of `proxy.ts`,
  which sends visitors without a session cookie to the sign-in page early.
- A feature's data that belongs to a member has a `userId` column referencing
  `user.id` with `onDelete: "cascade"`, and every query filters by the id that
  `currentUser` returns, never by an id that comes from the browser.
- The tables of Better Auth (`user`, `session`, `account`, `verification`,
  `rate_limit`, in `lib/schema.ts`) are written by Better Auth only: a feature never
  inserts, updates or deletes their rows.
- Emails go through `mailer()` (`lib/email.ts`); the texts of the account emails are in
  `lib/auth-emails.ts`. Tests never send: the unit tests give `createAuth` a mailer
  that keeps the emails in memory (`lib/auth.test.ts`), and the end-to-end tests read
  them as files (`e2e/mail.ts`), with a new address per test.
- `lib/auth.ts`, `lib/auth-providers.ts`, `lib/current-user.ts`, `lib/email.ts`,
  `proxy.ts` and the `/api/auth` route are the project's account setup: a change to
  them is the owner's decision.

## Verifying a change
- The home page shows the title.
- What a page saves is still there after a reload, on the `dev` preview and its copy
  of the database.
- `npm test` covers the logic of every feature: valid input, edge cases, invalid
  input.
- `npm run test:e2e` renders every page in a real browser and checks its
  accessibility.
- Signing up, verifying the address through the email, signing in and resetting the
  password still work on the `dev` preview, and so does continuing with Google and
  Microsoft when the project has their keys.

## Do not touch
- Generated, never edited by hand, never committed: `.next/`, `node_modules/`,
  `next-env.d.ts`, `*.tsbuildinfo`, `test-results/`, `playwright-report/`.
- Never committed: any `.env*` file but `.env.example`; `.vercel/`.
- `package-lock.json` is written by npm only.

## Environment variables
`DATABASE_URL` (the application, through Neon's connection pooler) and
`DATABASE_URL_UNPOOLED` (the migrations, at build time), among the variables of the
Neon integration: Vercel sets them for production and for the `dev` preview, each
pointing to its own database. Never in the repository, a `.env` file or a test: the
tests run on PGlite and need none.

`BETTER_AUTH_SECRET` signs the sessions, and `RESEND_API_KEY` lets Resend send the
emails: the owner sets them in Vercel, for production and the previews, and nobody
reads them back. The tests use fixed test values instead (`lib/auth.test.ts`,
`playwright.config.ts`). `MAIL_FROM` replaces Resend's test sender once a domain of
the owner is verified in Resend. `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
`MICROSOFT_CLIENT_ID` and `MICROSOFT_CLIENT_SECRET` are the keys of the project's
registrations with Google and Microsoft, set the same way; the Microsoft secret
expires (24 months at most), and the owner renews it before its date. Adding another
variable is a change of its own:
its value would live in the Vercel project, and `.env.example` would list its name
with an empty value.

## Deployment
Vercel, in Frankfurt (`fra1`), next to the database. The branch `production` is the
production deployment; only `dev` gets a preview deployment, with its own copy of
the database. `vercel.json` (`git.deploymentEnabled`) deploys no other branch, and
`scripts/migration-guard.mjs` stops any other build before it migrates: feature
branches are checked by the CI. `production` moves only when the owner merges `main`
into it.
