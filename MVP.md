# Assemble — v1 MVP Spec

**Project Name:** Assemble *(backup: Asembl)*  
**One-Sentence Goal:** Pick an outing preset (or Custom), get a shareable link in 10 seconds, and let friends **RSVP**, **vote on when & where**, and **claim what to bring**—updating live in real time.

---

## 1. Visual Vibe & Design Skill Priority

- **Aesthetic:** Minimalist foundation (clean whitespace, crisp typography, hairline borders, mobile-first layout) with clean, intentional bursts of color driven by each outing's template.
- **Anti-Slop Skill Priority (by GitHub stars):**
  1. `ui-ux-pro-max` (`nextlevelbuilder/ui-ux-pro-max-skill` — 159,174 stars)
  2. `design-taste-frontend` (`Leonxlnx/taste-skill` — 125,850 stars)
  3. `impeccable` (`pbakaus/impeccable` — 122,363 stars)
  4. `hallmark` (`Nutlope/hallmark` — 67,190 stars)
- **Conflict Rule:** When skills disagree on a rule during the build, follow the higher-star skill first and explicitly flag what the lower-star skill proposed instead.

---

## 2. Tech Stack ($0 Cost)

- **Framework:** Next.js (App Router) + TypeScript
- **Styling & UI:** Tailwind CSS + shadcn/ui + Lucide Icons
- **Database & Real-Time:** Supabase (PostgreSQL + Realtime Postgres Changes & Presence)
- **Validation:** Zod
- **Hosting:** Vercel (Hobby Tier) + Supabase (Free Tier)

---

## 3. Strict v1 Scope — What's IN (3 Screens Total)

### Screen 1: Home (`/`)
- Minimalist hero explaining Assemble in one glance.
- Interactive preset gallery (**7 built-in presets + Custom**) that jumps straight into creating an outing.

### Screen 2: Create Outing (`/new`)
- Pick or confirm a template (pre-fills accent color and starter blocks).
- Enter outing title + host display name + optional short note.
- Toggle which blocks to include: **Date Poll**, **Place/Activity Vote**, **Bring List**, **Notes**.
- Click **Create** → redirects straight to the live room.

### Screen 3: Live Outing Room (`/o/[slug]`)
- **1-Click Copy Invite Link** button.
- **Zero-Friction Guest Join:** Friends opening the link enter their name and join immediately (no signup wall). Host privileges are stored via a lightweight host token in the browser.
- **Crew & RSVPs:** Live list of participants, online presence dots, and one-tap **Going / Maybe / Out** status.
- **Date & Time Poll:** Anyone can add candidate dates/times and vote live; host can **Lock** the winner.
- **Place / Activity Poll:** Built-in OpenStreetMap place search & autocomplete (auto-fills venue name, address, inline map preview, and 1-tap Google Maps directions—or accepts any custom spot) + live upvoting; host can **Lock** the winner.
- **Bring / Task Checklist:** Pre-populated by template; anyone can add items, **Claim** (*"I've got this"*), and check them off live.
- **Logistics Note & Live Comments:** Shared note card (address, parking, dietary notes) + live comment feed.
- **Confirm Plan + Calendar Export:** Host flips status from `Planning` → `Confirmed` and anyone can download an `.ics` calendar file.

---

## 4. Built-in Outing Presets (7 + Custom)

| Preset | Accent | Default Blocks | Starter Bring Items |
| :--- | :--- | :--- | :--- |
| **Beach** | Ocean Teal | Date Poll, Spot Vote, Bring List, Notes | Cooler, Sunscreen, Towels, Speaker, Snacks |
| **Movie** | Deep Indigo | Date/Showtime Poll, Movie & Theater Vote, Notes | — |
| **Restaurant** | Warm Coral | Date Poll, Restaurant Vote, Notes | — |
| **Get-Together** | Warm Terracotta | Date Poll, Activity/Spot Vote, Bring List, Notes | Drinks, Snacks |
| **Party** | Vibrant Rose | Date & Location, Bring List, Notes | Ice, Drinks, Cups, Playlist, Snacks |
| **Game Outing** | Crisp Cobalt | Date Poll, Game/Venue Vote, Bring List, Notes | Extra Controllers, Board Games, Snacks |
| **Picnic** | Gingham Red | Date Poll, Park Vote, Bring List, Notes | Blankets, Basket, Drinks, Outdoor Games |
| **Custom** | User-picked | User toggles any blocks on/off | Blank |

---

## 5. Explicitly OUT of v1 *(Parked for v1.1 / v2)*

Do **not** build these until v1 is live and working end-to-end:
- **v1.1 (Next Up):** User accounts, login (`/login`), and "My Outings" dashboard (`/dashboard`) via Supabase Auth.
- **v2 (Extras):** Dark mode toggle, bill splitting, Google Places paid API upgrade, avatar uploads, email/push notifications.

---

## 6. Definition of "Done" for v1

- You can create a **Beach** outing on your laptop, open the invite link on your phone (or a second browser tab), join as a friend, vote on a date & spot, claim an item on the bring list, comment, lock the plan, and download the `.ics` file—with every change syncing live.
- Responsive at mobile (`390px`) and desktop (`1280px+`), clean minimalist aesthetic with zero generic slop.
- Deployed live on Vercel + Supabase Free Tier with a portfolio-ready `README.md`.
