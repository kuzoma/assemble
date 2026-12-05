# Assemble

<img src="./public/brand/assemble-logo.png" alt="Assemble logo" width="120" />

**Group plans that actually leave the chat.**

Assemble is a real-time collaborative web app for friend groups to plan outings, hangouts, and group activities without getting buried in a messy group chat—and without forcing everyone to create an account just to vote.

---

## Key Features (v1)

- **7 Opinionated Outing Presets + Custom:** Launch a **Beach**, **Movie**, **Restaurant**, **Get-Together**, **Party**, **Game Outing**, **Picnic**, or **Custom** room in seconds—each pre-loaded with its own accent palette, tailored polls, and starter bring-list items.
- **Zero-Friction Guest Join & Cross-Device Rejoin:** Friends open a single unguessable invite link (`/o/[slug]`), enter their name, and start voting immediately—or rejoin their existing name when switching from phone to laptop.
- **Live Multiplayer Sync & Presence:** Powered by a multiplexed Supabase Realtime channel (`postgres_changes` + `presence` + peer `broadcast` reconciliation) so RSVPs, votes, checklist claims, comments, and active room presence update live across devices.
- **Built-In Place Search & Inline Map Pins ($0 / Zero API Keys):** Type-as-you-search venue & address autocomplete (`/api/places` via Photon + Nominatim fallback) paired with a custom same-origin Web Mercator slippy-map renderer (`/api/map-tile` + theme-colored SVG pins) and 1-tap Google Maps directions.
- **Host Controls & RFC 5545 Calendar Export:** Hosts lock winning dates & locations, flip the plan from `Planning` → `Confirmed` → `Completed`, lock rooms against link spam, save a private Host Recovery Link, and unlock 1-click `.ics` calendar downloads for the whole crew.

---

## Tech Stack

| Layer | Choice |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, Partial Prerendering, Turbopack) + React 19 + TypeScript |
| **Styling & Design System** | Tailwind CSS v4 + Semantic CSS Custom Properties (`[data-accent]`) + Lucide Icons |
| **Database & Real-Time** | Supabase (PostgreSQL 17 + Row-Level Security + Supabase Realtime & Presence) |
| **Validation** | Zod (client & form validation) + PostgreSQL `CHECK` constraints & validated RPCs |
| **Maps & Geocoding** | OpenStreetMap (Photon + Nominatim fallback + cached same-origin tile proxy) |

---

## Architecture & Security Highlights

1. **Zero-Exposure Guest & Host Tokens**
   - Because v1 prioritizes zero-signup friction for invited friends, host and participant credentials are generated as high-entropy 24-character tokens in the browser and **SHA-256 hashed inside an unexposed `private` PostgreSQL schema** (`private.outing_secrets`, `private.participant_secrets`).
   - Raw tokens are never stored in `public` tables and never returned by `SELECT` queries.
   - All `public` tables enforce Row-Level Security (RLS) with read-only policies for Realtime subscriptions, while writes execute atomically through narrow, token-verified PostgreSQL RPCs (`set search_path = ''`)—requiring **zero `service_role` secret exposure** in client or serverless bundles.

2. **All 12 Foreign Keys Indexed + Denormalized Realtime Filtering**
   - Every foreign-key column across `outings`, `participants`, `poll_options`, `poll_votes`, `checklist_items`, and `comments` is explicitly indexed for fast joins and `ON DELETE CASCADE` cleanup.
   - Child tables carry `outing_id` with `REPLICA IDENTITY FULL` on mutable vote/checklist rows so Supabase Realtime subscriptions filter cleanly to the active room (`outing_id=eq.<uuid>`).

3. **Token-Driven Minimalist + Colorful UI**
   - Built on a warm architectural paper canvas (`#FAF9F6`) with `Outfit` + `Work Sans` typography, `tabular-nums` live vote tallies, 44px+ touch targets, WAI-ARIA combobox/radiogroup keyboard support, and `prefers-reduced-motion` fallbacks.
   - Full design token and skill reconciliation decisions are documented in [`DESIGN.md`](./DESIGN.md) and [`MVP.md`](./MVP.md).

---

## Running Locally

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local` and set your Supabase project URL and publishable key:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

### 3. Apply database schema & optional demo seed
Run [`supabase/schema.sql`](./supabase/schema.sql) followed by [`supabase/seed.sql`](./supabase/seed.sql) in your Supabase SQL Editor (creates all tables, `private` token-hash schema, indexes, RLS policies, `supabase_realtime` publication, RPCs, and the `/o/demo-beach-day` sample room).

### 4. Start the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) (and open a room link in a second browser/incognito window to test live sync).

---

## Deploying Free on Vercel ($0/month)

1. Push this repository to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add two Environment Variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Click **Deploy**.
5. *(Optional — Prevent Supabase Free-Tier 7-Day Pause):* In your GitHub repo **Settings → Secrets and variables → Actions → Variables**, add `APP_URL` set to your live Vercel URL (e.g. `https://assemble-xyz.vercel.app`). The included workflow [`.github/workflows/keep-supabase-warm.yml`](./.github/workflows/keep-supabase-warm.yml) pings `/api/health` every 4 days so portfolio visitors never hit a paused database.

---

## Roadmap

- **v1 (Shipped):** 7 presets + Custom, instant guest & host links, live RSVPs & presence, live date & spot polls with built-in map search & inline maps, claimable bring list, comments, and `.ics` calendar export.
- **v1.1:** Optional user accounts (`/login`) and **My Outings** dashboard (`/dashboard`) via Supabase Auth (`host_user_id` and `user_id` columns are already provisioned in `schema.sql`).
- **v2:** Dark mode toggle, group expense splitting, and optional notification reminders.
