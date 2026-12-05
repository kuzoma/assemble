# Assemble — Design System & Skill Conflict Ledger

**Source of Truth for Visual Direction, Tokens, Presets & Reconciled Design Rules**

---

## 1. Visual World & Surfaces

- **World:** Warm Minimalist Canvas with Intentional Preset Accents. Calm architectural paper surfaces keep collaborative planning readable and low-stress, while each outing's chosen preset injects a single unmistakable accent family.
- **Modes (Impeccable):**
  - `/` (Home) → **Persuade + Live Product Frame**: immediate clarity, real interactive outing preview in the first fold, tactile preset launchers below.
  - `/new` & `/o/[slug]` → **Operate**: scannability, zero-friction form inputs, 44px+ touch targets, instant keyboard focus, tabular vote counts, calm visual hierarchy.

---

## 2. Typography (`ui-ux-pro-max` Pairing #11 — Geometric Modern)

Self-hosted via `next/font/google` (`display: swap`):
- **Heading / Display (`--font-heading`):** `Outfit` (`500`, `600`, `700`) — geometric, friendly authority without generic `Inter` convergence. Tracking `-0.025em` on display sizes (floor `-0.04em`), `text-wrap: balance`.
- **Body & Controls (`--font-body`):** `Work Sans` (`400`, `500`, `600`) — crisp humanist-geometric legibility at `16px` minimum body size (`line-height: 1.55`), `65ch` max prose measure.
- **Data & Tallies:** `font-variant-numeric: tabular-nums` on all vote counts, RSVP tallies, checklist counts, and timestamps so numbers never jitter during live updates.

---

## 3. Token Architecture (`:root` & `[data-preset]`)

All colors flow through CSS custom properties declared in `:root` (zero raw hex values in component markup).

### Base Neutral Canvas (Light Mode v1)
| Token | Value | Purpose / Contrast |
| :--- | :--- | :--- |
| `--bg-canvas` | `#FAF9F6` | Warm architectural paper ground |
| `--bg-surface` | `#FFFFFF` | Primary interactive surface / room panels |
| `--bg-subtle` | `#F3F1EC` | Secondary well, unselected chips, subtle grouping |
| `--ink-primary` | `#161514` | Primary text (~16.8:1 on canvas) |
| `--ink-secondary` | `#524E49` | Supporting copy & labels (~7.6:1 on canvas — WCAG AAA) |
| `--ink-muted` | `#6E6962` | Metadata & helper text (~5.1:1 on canvas — WCAG AA) |
| `--border-hairline` | `#E6E2D8` | 1px structural divider |
| `--border-strong` | `#CFC9BC` | Control borders & hover emphasis |

### Preset Accent Palettes (All primary accents >= 4.5:1 with `#FFFFFF` text)
| Preset ID | Label | `--accent` | `--accent-hover` | `--accent-soft` | `--accent-border` | `--accent-ink` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `beach` | Beach | `#0E7490` | `#155E75` | `#ECFEFF` | `#A5F3FC` | `#164E63` |
| `movie` | Movie | `#2B3A67` | `#1E2A4A` | `#EEF2FF` | `#C7D2FE` | `#1E2A4A` |
| `restaurant` | Restaurant | `#C2410C` | `#9A3412` | `#FFF7ED` | `#FED7AA` | `#7C2D12` |
| `get-together` | Get-Together | `#B45309` | `#92400E` | `#FFFBEB` | `#FDE68A` | `#78350F` |
| `party` | Party | `#BE185D` | `#9D174D` | `#FFF1F2` | `#FECDD3` | `#831843` |
| `game-outing` | Game Outing | `#1D4ED8` | `#1E40AF` | `#EFF6FF` | `#BFDBFE` | `#1E3A8A` |
| `picnic` | Picnic | `#2F6F4E` | `#23533A` | `#ECFDF5` | `#A7F3D0` | `#1B4332` |
| `custom` | Custom | `#334155` | `#1E293B` | `#F1F5F9` | `#CBD5E1` | `#0F172A` |

---

## 4. Non-Negotiable Craft & Anti-Slop Rules

1. **No Emoji as UI Icons:** Crisp Lucide SVG icons only (`strokeWidth={1.75}`), `aria-hidden="true"` beside visible text.
2. **No Eyebrows / Tracked All-Caps Kickers:** Headings carry their own hierarchy; labels stay sentence-case in the body face.
3. **No Nested Cards or Ghost Cards:** Declare elevation once (1px hairline border on flat surfaces; soft offset shadow reserved for floating sheets/popovers). Never put a bordered card inside a bordered card—use hairline dividers or `--bg-subtle` rows inside a container.
4. **No Color-Only Status:** Presence, RSVP states, and locked poll winners always pair color with explicit text and/or a distinct icon.
5. **Touch & Keyboard Discipline:** Interactive controls minimum `44px` tall with `>= 8px` spacing; instant `:focus-visible` ring (`2px solid var(--accent)`, `2px` offset); skip-to-content link first in tab order.
6. **Motion Restraint:** Animate `transform` and `opacity` (plus crisp color/border state changes—never `transition: all`, never `width`/`height`). Linked preset cards lift `-2px` on hover; buttons press `scale(0.985)`; full `prefers-reduced-motion: reduce` fallback.
7. **Overflow & Viewport Safety:** `overflow-x: clip` on `html` and `body` (never `100vw`); `min-h-dvh` instead of `100vh`.

---

## 5. Reconciled Skill Conflicts Ledger

Priority order by live GitHub stars:
1. **`ui-ux-pro-max`** (159,174 ★)
2. **`design-taste-frontend`** (125,850 ★)
3. **`impeccable`** (122,363 ★)
4. **`hallmark`** (67,190 ★)

| # | Topic | Winning Rule Applied | Lower-Star / Competing Proposal Flagged |
| :--- | :--- | :--- | :--- |
| **1** | **Next.js Output Mode** | **Standard full-stack Next.js App Router** (`ui-ux-pro-max` #1 + `impeccable` #3 + project brief) to support dynamic `/o/[slug]` outing rooms, server actions, and real-time sync. | `design-taste-frontend` (#2) §4.0 proposes static export (`output: 'export'`), which is meant for static brochure sites and would break dynamic `/o/[slug]` rooms. |
| **2** | **Movie Preset Accent Color** | **Deep Cinema Indigo (`#2B3A67`)** — confirmed by user after reviewing alternatives; zero purple-to-blue gradients. | `design-taste-frontend` (#2) §6 & `hallmark` (#4) warn against violet/purple gradients. |
| **3** | **Surface Corner Radius** | **Soft geometric radius (`14px` containers, `10px` controls)** (`ui-ux-pro-max` #1 *Collaboration Tool / Soft UI + Minimalism* profile + `design-taste-frontend` #2 consumer-app `soft` radius + `impeccable` #3 `12–16px`). | `ui-ux-pro-max`'s pure *1950s Swiss* style row proposes `0px` sharp corners (while noting *"Do Not Use For: playful brands"*). |
| **4** | **Motion & Depth System** | **Blur & Depth (`impeccable` #3)** — selected by user after live side-by-side comparison: optical blur-to-crisp entrance, frosted glass sticky header, and accent-tinted offset hover shadows. | `ui-ux-pro-max` (#1) & `hallmark` (#4) default to `transform` and `opacity` only without blur/shadow transitions. |
| **5** | **Eyebrow Labels & Decorative Dots** | **Strict ban on tracked-uppercase eyebrows above headings and lone decorative status dots** (`impeccable` #3 + `hallmark` #4 Floor #9–10, reinforced by `ui-ux-pro-max` #1 `color-not-only`). | `design-taste-frontend` (#2) permits small category labels and pulsing status dots inside software fragments; we always pair live status indicators with explicit text (`3 live`, `Going`). |
| **6** | **Preset Picker Structure** | **Interactive Outing Launchers + Live Room Preview** (`MVP.md` brief + `ui-ux-pro-max` #1 *Interactive Product Demo* landing pattern + `design-taste-frontend` #2 live `app-frame`). | `impeccable` (#3) & `hallmark` (#4) warn against generic 3-up *"icon + heading + marketing blurb"* feature cards; our preset grid consists of functional launcher controls showing real starter blocks, not marketing filler. |
