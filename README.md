# WC26 Pick'em

A FIFA World Cup 2026 knockout-bracket pick'em for friends and family, with a live leaderboard. Everyone picks winners for every match from the Round of 32 through the Final; points are awarded per round as picks are confirmed by an admin.

No real accounts: players join with a shared group passcode, their name, and a 4-digit PIN.

## How it works

- **Join** (`/join`) — enter the group passcode, your name, and a 4-digit PIN. First time using a name creates an account; returning with the same name requires the matching PIN. Names listed in `ADMIN_NAMES` get admin access automatically.
- **Bracket** (`/bracket`) — pick a winner for any match where both teams are set and the match hasn't started yet. Picks can be changed until the match locks.
- **Leaderboard** (`/leaderboard`) — live scoring: R32 = 1pt, R16 = 2pts, QF = 4pts, SF = 8pts, Final = 16pts per correct pick.
- **Admin** (`/admin`, admin-only) — manage teams, assign teams to Round of 32 slots, and set match winners. Setting a winner automatically advances that team into its Round of 16 slot, and so on through the Final; clearing a winner cascades back down and clears any matches that depended on it.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) + React 19 + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [Drizzle ORM](https://orm.drizzle.team) with `pg` over Postgres
- [`jose`](https://github.com/panva/jose) for signed JWT session cookies, [`bcryptjs`](https://github.com/dcodeIO/bcrypt.js) for PIN hashing

## Local development

### Prerequisites

- Node.js 20+
- A Postgres database (local or hosted)

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project root:

   ```bash
   DATABASE_URL=postgres://user:password@localhost:5432/wc26
   SESSION_SECRET=some-long-random-string
   GROUP_PASSCODE=goal2026
   ADMIN_NAMES=Jason,Alex
   ```

   | Variable | Description |
   | --- | --- |
   | `DATABASE_URL` | Postgres connection string |
   | `SESSION_SECRET` | Random secret used to sign session JWTs — generate one with `openssl rand -base64 32` |
   | `GROUP_PASSCODE` | Shared passcode required to join the group |
   | `ADMIN_NAMES` | Comma-separated list of names (case-insensitive) that get admin access on join |

3. Push the schema to your database:

   ```bash
   npm run db:push
   ```

4. Seed the empty bracket (creates all R32–Final match slots with no teams assigned yet):

   ```bash
   npm run db:seed
   ```

5. Start the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000), join with your `GROUP_PASSCODE`, and use `/admin` (if your name is in `ADMIN_NAMES`) to add teams and set up the first-round matchups.

## Deploying to Vercel

1. Push this repo to GitHub and import it into [Vercel](https://vercel.com/new).
2. Provision a Postgres database — [Neon](https://neon.tech) and [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres) both have free tiers that work out of the box with the `pg` driver used here.
3. In the Vercel project's Environment Variables settings, add:
   - `DATABASE_URL` — the connection string from your Postgres provider
   - `SESSION_SECRET` — a long random string (`openssl rand -base64 32`)
   - `GROUP_PASSCODE` — the passcode your group will use to join
   - `ADMIN_NAMES` — comma-separated admin names
4. Deploy. After the first deploy, run the schema push and seed once against the production database (with `DATABASE_URL` pointed at production):

   ```bash
   DATABASE_URL=... npm run db:push
   DATABASE_URL=... npm run db:seed
   ```

5. Share the URL, passcode, and instructions with your group, then use `/admin` to fill in the Round of 32 matchups as the official bracket is announced.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run db:push` | Push the Drizzle schema to the database |
| `npm run db:seed` | Seed empty bracket match slots (no-op if matches already exist) |
