# ACE BALLERZ — Handover Guide

Repo: `https://github.com/David-OMS/ace-pl.git`

---

## 1. Where Everything Lives

- **GitHub (`David-OMS/ace-pl`):** All frontend code, server actions, database queries, and SQL migration files.
- **Vercel:** Hosts the live site (`https://ace-pl.vercel.app`). Whenever code lands on `main`, Vercel builds and deploys it automatically. Production env vars live in **Vercel → Project → Settings → Environment Variables**.
- **Supabase (`ACE-PL`):** Postgres database, user login (Auth), and player photos (`player-photos` storage bucket). **This database already holds live league and fantasy data** — be careful with deletes/resets.

---

## 2. How to Set Up Locally

You need **Node.js 24** (`.nvmrc`) and **Git**.

```bash
git clone https://github.com/David-OMS/ace-pl.git
cd ace-pl
npm install
```

Create a file named `.env.local` in the project folder (git ignores it — never commit it). The app variables are copied from Vercel or the Supabase API settings:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=<from Vercel or Supabase>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable or anon key>
SUPABASE_SECRET_KEY=<server secret key>
SUPABASE_PROJECT_REF=<the 20-character project id>

# Direct Postgres URL for CLI migrations and generated types.
SUPABASE_DB_URL=postgresql://postgres.<project-ref>:<database-password>@<pooler-host>:5432/postgres

# Push notifications + cron (bell is hidden when the public key is empty)
NEXT_PUBLIC_VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=
CRON_SECRET=
```

`SUPABASE_DB_URL` is intentionally different from `NEXT_PUBLIC_SUPABASE_URL`:

- `NEXT_PUBLIC_SUPABASE_URL` lets the app connect through Supabase API routes.
- `SUPABASE_DB_URL` lets the CLI connect directly to Postgres for `db:push` and `db:types`.

- If the repository already has `NEXT_SUPABASE_DB_URL` in `.env.local`, rename it to `SUPABASE_DB_URL`. The scripts also accept the old name for compatibility.
- Never commit `.env.local` or paste a real database password into GitHub, issue reports, or chat.

Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

### Useful commands (`package.json`)

| Command                        | What it does                                                               |
| ------------------------------ | -------------------------------------------------------------------------- |
| `npm run dev`                  | Run the app locally                                                        |
| `npm run check`                | Check TypeScript, ESLint, and Prettier formatting                          |
| `npm run format`               | Auto-fix Prettier formatting issues                                        |
| `npm run build`                | Run a production build (same check Vercel runs)                            |
| `npm run db:new <name>`        | Create a new empty `.sql` file in `supabase/migrations/`                   |
| `npm run db:push -- --dry-run` | Preview migrations without changing the database                           |
| `npm run db:push`              | Push new migrations using `SUPABASE_DB_URL` (no Supabase login)            |
| `npm run db:types`             | Update `src/types/database.ts` using `SUPABASE_DB_URL` (no Supabase login) |

---

## 3. Where to Find Things in the Code

```text
src/app/                 Page URLs. Keep these short — load data and render a feature screen.
  (fan)/                 Public and logged-in user pages
  admin/                 Admin pages
  sign-in/ auth/ claim/  Login, password reset, and player claim pages

src/features/<name>/     All 17 app features (fantasy, matches, players, standings, etc.)
  domain/                Pure calculation rules (no database or UI)
  actions/               Server writes ("use server" functions that save to the DB)
  queries/               Database reads
  components/            UI components for that feature
  copy.ts                All text/labels shown on screen
  routes.ts              URL paths for this feature
  index.ts               Main exports for this feature
  server.ts / server/    Server-only exports (auth/admin/DB helpers)

src/config/              Numbers and rules (budget, scoring points, kickoff time, team colours, cache time)
src/theme/               App colours and fonts (street.css, retro.css, fonts.ts, dark/light toggle)
src/ui/                  Shared buttons, cards, dropdowns, player avatars, table rows
src/lib/                 Supabase clients, date formatting, cache helpers, logger
src/proxy.ts             Runs on requests to forward password resets and refresh login cookies
src/types/database.ts    TypeScript copy of all database tables and functions
supabase/migrations/     SQL files that create or alter database tables
```

---

## 4. How to Do Common Changes

### Change a rule or number (budget, points, kickoff time, max club limit)

Do not search-and-replace numbers inside pages. Edit the config file:

- Fantasy squad size, budget default, max 3 per club, formations, deadline time: `src/config/fantasy.ts`
- Fantasy match points table: `src/config/fantasy-scoring.ts`
- Auto-fixture start time and match spacing: `src/config/fixture-schedule.ts`
- Team kit colours: `src/config/team-colors.ts`

### Change text shown on screen

Edit `copy.ts` inside that feature folder (for example, `src/features/fantasy/copy.ts`).

### Change colours, fonts, or dark mode

Edit `src/theme/street.css` (main app), `src/theme/retro.css` (fantasy), or `src/theme/fonts.ts`.

- Do not write hex colours like `#ffffff` inside components — ESLint blocks them outside `src/theme/` and `src/config/`.
- Dark/light mode is saved in a cookie and passed from the server layout into `ThemeModeToggle` so the page loads in the right mode without errors.

### Add a new page

1. Create `page.tsx` under `src/app/(fan)/...` or `src/app/admin/...`.
2. For an admin page, call `await requireAdmin(path)` at the top.
3. Look at `src/app/(fan)/league/page.tsx` as a clean example to copy.

### Save something to the database (Server Action)

1. Put a new file in `src/features/<name>/actions/` with `"use server";` at line 1.
2. Check input with Zod, check who is logged in (`checkAdminAccess()` for admins, `auth.getUser()` for users), write to Supabase, then call `revalidatePath(...)` and `revalidateFanPublic()` if public pages changed.
3. Look at `src/features/players/actions/create-player.ts` as a clean example to copy.
4. Use `createSupabaseServerClient()` (`src/lib/supabase/server-client.ts`) for normal actions. Only use `createSupabaseAdminClient()` (`src/lib/supabase/admin-client.ts`) when a system write needs to bypass user permissions (such as scoring fantasy points or creating accounts).

### Add or change a database table

1. Create a migration file:
   ```bash
   npm run db:new add_my_table
   ```
   (Look at `supabase/migrations/20261121120200_fraud_watch_team.sql` as an example.)
2. Write the SQL inside the new file under `supabase/migrations/`. Turn on Row Level Security (`alter table public.my_table enable row level security;`) and add access rules (`create policy ...`), or Supabase will block reads/writes.
3. Apply it to Supabase:
   ```bash
   npm run db:push -- --dry-run
   npm run db:push
   npm run db:types
   ```
   - `SUPABASE_DB_URL` must be present in `.env.local`.
   - No Supabase dashboard login, project linking, or Management API access is required.
   - Review the dry-run before pushing.
   - If a migration was already applied manually outside this migration workflow, repair the migration history only after confirming that it is safe to do so.

### Updating the frontend or app

Pull the latest code, make the change, run the checks, commit it, and push:

```bash
git checkout main
git pull
git checkout -b fix/short-description

# make your changes

npm run check
npm run build
git add <changed-files>
git commit -m "fix(fantasy): explain transfer count"
git push -u origin HEAD
```

You can push straight to `main` or open a pull request.
After code reaches `main`, Vercel deploys it automatically.

---

## 5. Rules That Will Fail Your Build or Lint if Broken

ESLint (`eslint.config.mjs`) enforces these automatically:

- **File size:** max **250 lines** per file (**200 lines** for files in `components/` and `src/ui/`), not counting blanks or comments. Split big files into smaller helpers.
- **Function size:** max **50 lines** per function, max depth 3, max 3 parameters.
- **No `any`, no `!`, no `console.log`** (use `logger` from `src/lib/logger.ts`).
- **Feature imports:** only import from `@/features/<name>` or `@/features/<name>/server` — never deep-import `@/features/<name>/queries/...`.
- **Client vs server split:** never import a `"server-only"` file inside a `"use client"` component (and don't re-export server-only code from a feature's `index.ts` if client components import that `index.ts` — use `server.ts` instead).

---

## 6. Things To Keep As They Are

- **Stats are calculated from match rows:** never store manual goal/point totals directly; standings, leaderboards, and fantasy points calculate from `match_participations` and `match_events`.
- **Appearances only count `completed` matches:** opening match entry in admin saves draft `played` rows early, so queries must ignore unfinished/walkover fixtures.
- **Fantasy scoring only runs on Publish:** do not recalculate fantasy totals inside page loads (`GET`). Scoring runs when an admin clicks Publish or **Publish update** on a fixture.
- **Player photos skip Vercel optimization:** upload already crops photos to 512×512 JPEGs in Supabase Storage, and `src/ui/player-avatar.tsx` uses a normal `<img>` tag so Vercel's free 5K/month image transform limit isn't exceeded. Do not change `PlayerAvatar` back to `next/image`.
- **League table row links:** keep `SoftNavLink` inside table cells (`standing-row.tsx`), not an `absolute inset-0` overlay on `<tr>`, or clicks on the table/header can open the wrong team.
- **Dates & times:** `created_at`/`updated_at` are UTC (`timestamptz`), while `game_days.played_on` and `fixtures.kickoff_time` are Nigeria (`Africa/Lagos`) dates/times. Use `src/lib/dates/` instead of browser timezone conversions.
- **Automated price changes:** Vercel Cron calls `/api/cron/fantasy-prices` every Thursday 23:30 UTC (00:30 Lagos, just after the deadline). It prices the gameweek whose deadline just passed, once (`fantasy_price_runs`), using that week's transfers (+0.1m per 2 in, −0.1m per 2 out, netted, capped at ±0.3m per gameweek; see `src/config/fantasy.ts`); every change is logged in `fantasy_price_changes`, and Admin → Players → Prices shows the live transfer monitor. Admin → Players → Prices still works for manual edits.
- **Deadline push reminders:** the bell in the fan header subscribes a browser (`push_subscriptions`). Vercel Cron calls `/api/cron/fantasy-deadline` on Thursday 09:00 UTC (10:00 Lagos) and each browser gets one reminder per gameweek. Needs `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` and `CRON_SECRET` in Vercel (generate keys with `npx web-push generate-vapid-keys`). Both cron routes reject requests without `Authorization: Bearer <CRON_SECRET>`.
- **Free transfers carry over:** when the last fixture of a game day finishes, every team gets +1 free transfer on top of any unused ones, banked up to `FANTASY_MAX_BANKED_TRANSFERS` (5) in `src/config/fantasy.ts` (`refresh-free-transfers.ts`). Example: 1 unused before the GW3 deadline → 2 for GW4 → 3 for GW5. Nothing banks during the unlimited weeks (`FANTASY_UNLIMITED_THROUGH_GAMEWEEK`), so the first limited week starts at 1. Re-opening a finished game day and finishing it again grants another +1.
- **Fantasy pitch has no photos:** players are drawn as vector kit shirts in their club colour (`kit-shirt.tsx`, colour from `teams.color` via `withClubColors`). Players without a club get `NEUTRAL_KIT_COLOR`.
- **League award cards** (Most goals, Best defence, Form team, Most cards) are derived from the standings, form and `yellow_card` + `red_card` match events; nothing is stored.
