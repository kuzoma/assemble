# Assemble Cookie & Local Browser Storage Policy (Draft)

> **Draft Notice:** This document is a technical policy draft tailored to Assemble's actual storage behavior. Have a qualified attorney review it before relying on it as formal legal advice for commercial launch.

**Effective Date:** December 5, 2026  
**Service:** Assemble ("we", "our", or "the Service")

---

## 1. Overview: Cookies vs. Local Browser Storage

When you create or join an Assemble room without an account, or when you sign in to sync your rooms across devices, Assemble stores small pieces of data in your browser's **Local Storage (`window.localStorage`)**.

Under privacy frameworks such as the EU ePrivacy Directive, UK PECR, and GDPR, browser `localStorage` is regulated alongside HTTP cookies. This policy explains exactly what Assemble stores on your device, why it is stored, and how you can clear it at any time.

---

## 2. Zero Advertising or Tracking Cookies

Assemble **does not** use:
- Advertising or retargeting cookies
- Cross-site tracking pixels
- Third-party behavioral analytics cookies
- Social media tracking widgets

Every storage item Assemble sets is **strictly necessary** to deliver the core features you explicitly request (remembering which rooms you host or joined, and keeping you signed in when you choose to log in).

---

## 3. Exact Storage Keys Used by Assemble

| Storage Key | Type | When It Is Set | Purpose | Retention |
| :--- | :--- | :--- | :--- | :--- |
| `assemble:room-sessions:v1` | `localStorage` (Strictly Necessary) | When you create an Assemble room, join a room with your display name, or open a Host Recovery Link | Stores random room session tokens (`hostToken`, `guestToken`) and your room `participantId` so your browser remembers your votes, RSVP, checklist claims, and host controls without requiring an account | Remains in your browser until you clear site data |
| `sb-*-auth-token` | `localStorage` (Strictly Necessary) | Only when you voluntarily create an account or sign in at `/login` | Stores your signed Supabase Auth session token (JWT) and refresh token so your **My Assembles** list stays synced across devices | Automatically expires and refreshes while signed in; deleted immediately when you click **Sign out** |

*(In strict private-browsing modes where `localStorage` is blocked by browser settings, Assemble falls back to temporary in-memory storage that is erased as soon as you close the tab.)*

---

## 4. How to View or Clear Local Storage

You are in full control of browser storage at all times:
1. **Sign Out:** Clicking **Sign out** inside the **My Assembles** drawer immediately clears your authentication session token.
2. **Browser Settings:** In Chrome, Edge, Safari, or Firefox, open **Site Settings / Privacy** for this domain and select **Clear data** to erase `assemble:room-sessions:v1` and any local room links stored on that device. *(Note: if you host a room without an account and clear browser storage, save your private Host Recovery Link first so you can restore host controls later.)*

---

## 5. Updates & Contact

If Assemble introduces optional analytics or non-essential cookies in a future version, this policy will be updated and prior opt-in consent will be requested where required by law.

For questions regarding this policy, open an issue on the project repository at `https://github.com/kuzoma/assemble`.
