# Assemble: Product Story, Positioning & Trust Overview

**The easiest way for friends to plan outings together.**

Assemble is a live, collaborative outing planner built for real-world friend groups. It turns messy group-chat debates into one shared, real-time Assemble room where everyone can pick a time, vote on a spot, claim what to bring, and add the final plan straight to their calendar, without forcing invited friends to download an app or create an account.

**Core Pitch in One Sentence:** Assemble gives friend groups one live link to turn "we should hang out soon" into a confirmed date, mapped location, shared bring list, and calendar invite in minutes, with zero mandatory sign-ups and zero ad tracking.

---

## 1. The Idea Behind Assemble & Why We Built It

Every friend group knows the exact moment a great plan falls apart.

Someone drops an idea in the group chat: *"Beach day this weekend?"* or *"Let's do a picnic on Saturday."* For ten minutes, everyone is excited. Then 70 messages roll in. Three Saturdays get floated, two restaurant links get buried under memes, nobody is sure whether "I'm down" means a real RSVP, and two different people show up with cups while nobody brings ice.

When someone tries to bring order using existing software, they hit the opposite problem:
- **Heavy event platforms** treat a casual hangout like a ticketed party or wedding blast, demanding phone numbers, emails, or app installs before friends can even see or vote on options.
- **Corporate scheduling and poll tools** only solve one slice of the problem (like picking a time) and feel cold, transactional, and disconnected from the rest of the outing.
- **Calling a "planning committee"** puts all the chasing, tallying, and reminding on one exhausted organizer.

**We built Assemble to close the gap between the group chat and actually showing up.** The idea is simple: drop one Assemble link into the chat you already use, let everyone weigh in live in seconds, lock the winning plan, and go enjoy your friends.

---

## 2. What Assemble Stands For

1. **Momentum Over Friction**
   Planning with friends should feel lighter than texting, never heavier. Invited friends tap a link, type their first name, and immediately vote, RSVP, or claim an item. No app store detour and no forced registration wall.
2. **One Room Instead of Ten Threads**
   Dates, places, maps, headcount, bring lists, and notes belong in one calm, living space where everyone sees updates happen in real time.
3. **Warmth Without Clutter**
   Social software should feel human and inviting rather than corporate or chaotic. Assemble pairs a clean, warm editorial canvas with expressive, mood-matched color palettes tailored to the kind of hangout you are planning.
4. **Privacy as a Default, Not an Upsell**
   Hanging out with friends is personal. Assemble refuses ad networks, cross-site trackers, and contact-list harvesting. People share only what is needed to make the outing happen.

---

## 3. What We Have Today (What We Built)

Assemble is a complete, live web application ready for real friend groups across mobile and desktop:

| Capability | What Users Experience | Why It Sells |
| :--- | :--- | :--- |
| **8 Tailored Outing Presets** | Instant starters for **Beach**, **Picnic**, **Movie**, **Restaurant**, **Get-Together**, **Party**, **Game Outing**, and **Custom** rooms, each with its own signature color theme and smart starter items. | Organizers never start from a blank page; spinning up an Assemble room takes under 30 seconds. |
| **One-Tap Guest Join** | Friends open an unguessable room link (`/o/...`), enter their display name, and participate right away. Returning on a second device lets them rejoin seamlessly. | Eliminates the #1 reason group polls get ignored: login fatigue. |
| **Live Multiplayer Polls & Presence** | Real-time voting on dates/times and locations/activities, live `Going` / `Maybe` / `Can't make it` RSVPs, and active presence indicators showing who is in the room right now. | Everyone watches consensus form live without refreshing the page or counting emojis in chat. |
| **Built-In Venue Search & Interactive Maps** | Instant place autocomplete while proposing spots, paired with an inline interactive map, color-matched pins, and one-tap Google Maps directions. | Friends see exactly where each option is before voting and know straight where to go on the day. |
| **Claimable Shared Bring Lists** | A collaborative checklist where guests claim items (like *"Checkered blanket"*, *"Cooler & ice"*, or *"Board games"*) or add new ones on the fly. | Prevents duplicate supplies, forgotten essentials, and awkward last-minute texts. |
| **Host Finalization & Calendar Sync** | Hosts lock the winning date and spot, flip the room to **Confirmed**, lock the room if needed, and unlock **1-click Add to Google Calendar** plus universal `.ics` downloads for Apple and Outlook calendars. | Turns a group vote into a real commitment on everyone's calendar. |
| **Optional Cross-Device Accounts (`My Assembles`)** | Active organizers and frequent attendees can optionally sign in from the top bar to sync every Assemble they host or join across their phone and laptop inside the **My Assembles** drawer. | Casual guests stay friction-free, while power users never lose track of upcoming plans. |

---

## 4. Ready-to-Use Pitch Copy

- **Short Tagline:** *The easiest way for friends to plan outings together.*
- **30-Second Pitch:**
  *"Group chats are great for sparking hangout ideas, and terrible for finishing them. Assemble gives your crew one live room link where everyone votes on dates and mapped locations, updates their RSVP, and claims what to bring in real time, with zero app downloads or forced sign-ups. Once the host locks the winner, everyone adds it to Google or Apple Calendar in one tap. And for frequent planners, optional accounts keep every upcoming Assemble synced across phone and laptop."*

---

## 5. The Technology Stack & What It Was Built On

Assemble is built on modern, production-grade cloud infrastructure chosen for speed, instant multiplayer updates, mobile reliability, and sustainable unit economics:

- **Application & Frontend (`Next.js 16`, `React 19`, `TypeScript`):** Built on the modern React and Next.js App Router foundation and delivered globally over **Vercel's** edge network for fast loads on mobile data and desktop alike.
- **Design System (`Tailwind CSS v4` + Custom Semantic Tokens):** Engineered around a warm minimalist surface system (`Outfit` + `Work Sans` typography) with dynamic per-preset accent theming and accessible keyboard and touch controls.
- **Database, Realtime Engine & Auth (`Supabase` on `PostgreSQL 17`):**
  - **PostgreSQL 17** serves as the relational source of truth with strict schema validation (`Zod` + database constraints).
  - **Supabase Realtime** powers live WebSocket synchronization (`postgres_changes`, room `presence`, and peer `broadcast`) so every vote, RSVP, and item claim appears across all open screens immediately.
  - **Supabase Auth** handles optional email/password and passwordless magic-link accounts.
- **Maps & Places (`OpenStreetMap` via `Photon` & `Nominatim`):** Server-proxied venue search and custom same-origin map tile rendering deliver crisp interactive maps without relying on invasive third-party map SDKs.

---

## 6. How Security Is Guaranteed

Assemble was architected from day one so that effortless guest access never comes at the expense of account or room security:

1. **Cryptographic Session Hashing (`SHA-256` in an Unexposed `private` Schema)**
   When a host creates a room or a guest joins without an account, their browser generates a high-entropy 24-character secret token. Public database tables **never** store raw tokens. Instead, only `SHA-256` cryptographic hashes are stored inside a locked-down `private` PostgreSQL schema that cannot be queried from the public API. Every vote, RSVP, checklist claim, or host action is verified inside narrow database functions before any change is written.
2. **Industry-Standard Account Protection (`bcrypt` + Signed Sessions)**
   When a user chooses to create an Assemble account, passwords never pass through custom application storage. **Supabase Auth** hashes passwords using `bcrypt` and issues short-lived, cryptographically signed JWT sessions over `HTTPS`/`TLS`. Passwordless one-click email links are also supported for users who prefer not to manage a password at all.
3. **Database-Enforced Row-Level Security (RLS)**
   Every database table has PostgreSQL Row-Level Security enabled. Personal synced event lists (`account_outings`) enforce strict owner-only policies (`auth.uid() = user_id`) directly inside PostgreSQL, guaranteeing that one signed-in user can never read, modify, or enumerate another user's tracked events.
4. **Zero Exposed Admin Secrets & Built-In Host Safeguards**
   No privileged database admin keys (`service_role`) are ever shipped to the client. Hosts receive a private **Host Recovery Link** to restore host permissions safely and can **lock** any Assemble room once plans are set so forwarded links cannot tamper with finalized details.

---

## 7. How Everyone's Privacy Is Protected

Assemble treats privacy as a core product promise rather than fine print:

- **Visible Trust Commitment:** Every page on Assemble includes a clickable **"Strictly necessary storage only. Zero ad trackers."** badge in the footer that opens Assemble's plain-English Cookie, Storage & Security Policy (`/legal`).
- **Zero Ad Trackers, Pixels, or Data Brokers:** Assemble loads zero advertising cookies, zero retargeting pixels, and zero cross-site behavioral trackers. User data is never sold, rented, or shared with advertisers.
- **Strict Data Minimization for Guests:** Friends invited to an Assemble room are never forced to hand over an email address, phone number, contact list, or social login just to participate. All they need is the name their friends know them by.
- **Account Emails Stay Private from Room Guests:** Even when a host or participant signs in to sync their **My Assembles** list, public room tables never expose their email address or internal account ID to other people viewing the room link.
- **Private, Server-Proxied Map Lookups:** Searching for a restaurant, park, or beach routes through Assemble's own server endpoints rather than embedding third-party ad-tech map widgets that fingerprint visitors across the web.
- **Unguessable Links & Full User Control:** Rooms are private to people holding the unique invite link and are never listed in a public directory. Users can remove synced rooms in one click, sign out immediately, or clear local browser storage at any time.
