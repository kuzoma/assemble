# Assemble Security & Privacy Policy (Draft)

> **Draft Notice:** This document is an operational security and privacy draft aligned with Assemble's v1/v1.1 architecture. Review with legal counsel and add your production contact email/business address before commercial operation.

**Effective Date:** December 5, 2026  
**Service:** Assemble ("we", "our", or "the Service")

---

## 1. Data Minimization Principle

Assemble is designed to collect the minimum data needed for friends to coordinate group outings:

1. **Using Assemble Without an Account (Guest & Host Sessions):**
   - **What you provide:** Outing title, chosen preset, display name (first name or nickname), poll options/votes, checklist items, optional logistics notes, and room comments.
   - **What we do NOT collect:** No email address, phone number, password, or real legal name is required to create or join an Assemble room.

2. **Optional Account Sign-In (`/login`):**
   - **What you provide:** Your email address and (unless using one-click email links) a password.
   - **Why it is collected:** Solely to authenticate you and sync your **My Assembles** room list across your devices.

---

## 2. Technical Security Controls in Place

### 2.1 Password & Session Security
- Passwords are never stored or logged by Assemble's application code. Authentication is handled by **Supabase Auth**, which hashes passwords using `bcrypt` and transmits all credentials exclusively over TLS/HTTPS.
- Authenticated sessions use short-lived, cryptographically signed JSON Web Tokens (JWTs).
- One-click email sign-in links are available so users never have to create or reuse a password.

### 2.2 Cryptographic Hashing of Room Tokens
- When an unauthenticated host or guest joins a room, the browser generates a high-entropy 24-character random token.
- The PostgreSQL database stores only a **one-way SHA-256 hash** of these tokens inside an unexposed `private` database schema (`private.outing_secrets`, `private.participant_secrets`).
- Raw host and guest tokens cannot be read through public API queries.

### 2.3 Row-Level Security (RLS) & Tenant Isolation
- Every table in PostgreSQL enforces **Row-Level Security (RLS)**.
- Account-to-room associations live in `public.account_outings`, restricted strictly by `(select auth.uid()) = user_id`. Anonymous visitors have zero read/write access to `account_outings`, and signed-in users can access only their own synced list.
- Public room tables (`outings`, `participants`, `poll_options`, `poll_votes`, `checklist_items`, `comments`) do not store or expose user email addresses or account UUIDs.
- All database mutations execute through input-validated PostgreSQL RPC functions (`search_path = ''`) with character-length and format constraints enforced at both the application layer (Zod) and database layer (`CHECK` constraints).

### 2.4 Privacy-Preserving Location Search & Map Tiles
- When you search for a venue or expand an inline map inside an Assemble room, requests pass through Assemble's server-side proxy routes (`/api/places` and `/api/map-tile`) to OpenStreetMap / Photon services rather than loading third-party map scripts or cross-origin iframes in your browser.

---

## 3. Infrastructure & Subprocessors

| Provider | Role | Region / Details |
| :--- | :--- | :--- |
| **Supabase** | Managed PostgreSQL 17 database, Authentication, and Realtime WebSocket sync | EU (`eu-west-1`), encrypted in transit and at rest |
| **Vercel** | Application hosting, edge TLS termination, and serverless API routes | Global HTTPS edge network |
| **OpenStreetMap / Komoot Photon** | Venue/address lookup and map tiles (proxied server-side, no user identifiers sent) | Public geographic data only |

Assemble never sells user data or shares outing details with advertisers or data brokers.

---

## 4. Shared Link Visibility & User Responsibilities

- Assemble rooms are accessible to anyone who possesses the room's unguessable URL (`/o/[slug]`).
- Treat room links like private group-chat links: share them only with people invited to the outing, and avoid posting sensitive personal information (such as gate codes or financial details) in public comments if the link is shared widely.
- Hosts can click **Lock room** inside any Assemble room to block new guest joins and new poll submissions once the crew is set.

---

## 5. Data Deletion & Account Rights

- **Removing Synced Rooms:** Signed-in users can remove any room from their **My Assembles** list at any time using the remove icon inside the drawer.
- **Account & Data Deletion Requests:** Users may request deletion of their account or hosted rooms via the repository issue tracker (`https://github.com/kuzoma/assemble`) or designated project contact channel.

---

## 6. Vulnerability Reporting

If you discover a potential security issue in Assemble, please report it responsibly through GitHub Security Advisories on `https://github.com/kuzoma/assemble/security` rather than disclosing exploit details publicly.
