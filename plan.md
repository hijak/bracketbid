
# 0) Architecture (Low-ops)

* **Database:** PostgreSQL or MySQL with connection pooling (PgBouncer/ProxySQL).
* **Backend:** Node.js/Express or Python/FastAPI with JWT auth, WebSocket for realtime, file storage (AWS S3/CloudFlare R2).
* **Auth:** JWT-based authentication (email/password + OAuth via Auth0/Firebase Auth or custom).
* **Payments:** Stripe Checkout + Billing Portal (one-off event unlocks + subscriptions).
* **Hosting:**

  * Web (Vue + Sigma-UI): Cloudflare Pages / Vercel.
  * Backend API: Railway / Render / DigitalOcean App Platform.
  * Database: Neon / PlanetScale / DigitalOcean Managed DB.
  * Flutter app: Play Store / TestFlight; optional Flutter web fallback.
* **Notifications:** Firebase Cloud Messaging (mobile) + email (Resend/Mailersend).
* **Analytics:** Plausible (web), Firebase Analytics (mobile).
* **CI/CD:** GitHub Actions (lint, tests, deploy).

---

# 1) Core Domains & Roles

**Entities**

* **Org** (club/PTA/venue) → has Owners/Admins/Staff.
* **Event** (date range) → contains **Tournaments** and **Auctions**.
* **Tournament** → divisions, players/teams, rounds, matches, rules (Swiss/round-robin/single-elim), standings, QR check-ins.
* **Auction** → lots, bid rules (min increment, buy-now, soft-close), winners, receipts.
* **Users** → roles per Org and per Event (Owner, Admin, Staff, Player, Bidder, Viewer).

**Roles & Permissions (high-level)**

* **Owner/Admin:** manage org, events, billing, full CRUD.
* **Staff:** run check-ins, enter scores, open/close lots, export results.
* **Player:** join tournaments, report results if allowed.
* **Bidder:** view lots, place bids, checkout if buy-now used.
* **Viewer:** read-only.

---

# 2) Feature Set (MVP → V1)

## Tournaments (Micro Tournament Maker)

* Create divisions; choose format: **Round-Robin**, **Swiss (N rounds)**, **Single Elim**.
* **Bracket generator** (seeded or random), **Swiss pairing** (avoid rematches, balance colors/sides if applicable).
* **QR check-in** for players (onsite), **late join** handling.
* **Live scoreboard** + “Now Playing” view (TV screen).
* **Offline mode** for staff tablets (local cache, queue sync).
* **Exports:** PDF/CSV of brackets, final standings.

## Silent Auctions (Club Silent Auction)

* Create lots (title, description, images, starting price, min increment, buy-now, donor info).
* **Bid flow:** place/edit auto-bid max; live leading indicator; **soft-close** option (extend N min on bids inside last X min).
* **Lot groups** (close in waves).
* **QR join** for attendees (event code + deep link).
* **Winners & settlement:** record winners, optional Stripe charge links, receipts.

## Shared

* **Event dashboard** (tiles: check-ins, live matches, lots ending soon).
* **Role-based views**.
* **Theme:** mirror Sigma-UI (tokens for spacing, radius, elevation).
* **Localization & currency**.
* **Audit log** (who did what).
* **Basic billing:** free org (1 active event), Pro (unlimited + soft-close + exports + branding).

---

# 3) Data Model (PostgreSQL / MySQL)

Tables (abridged)

* `orgs` (id, name, slug, plan, created\_by)
* `org_members` (org\_id, user\_id, role)
* `events` (id, org\_id, name, venue, start\_at, end\_at, code, settings\_json)
* `tournaments` (id, event\_id, name, format, rules\_json, status)
* `players` (id, event\_id, user\_id NULLABLE, display\_name, rating, checked\_in\_at)
* `tournament_entries` (tournament\_id, player\_id, seed, dropped\_at)
* `rounds` (id, tournament\_id, number, status)
* `matches` (id, tournament\_id, round\_id, a\_player\_id, b\_player\_id, table\_no, status, result\_json)
* `standings` (tournament\_id, player\_id, wins, losses, draws, buchholz, sos, points)
* `auctions` (id, event\_id, rules\_json, status)
* `lots` (id, auction\_id, title, desc, start\_price, min\_increment, buy\_now\_price, closes\_at, soft\_close\_sec, group\_id)
* `bids` (id, lot\_id, bidder\_id, amount, auto\_max, created\_at)
* `winners` (lot\_id, bidder\_id, final\_amount, invoice\_id)
* `invoices` (id, org\_id, user\_id, stripe\_invoice\_id, status, total)
* `files` (id, owner\_type, owner\_id, path, mime)
* `audit_logs` (id, org\_id, actor\_id, action, meta\_json, created\_at)

Indexes & constraints:

* Unique `(event_id, code)` for join codes; unique `(lot_id, bidder_id, created_at)` for dedupe.
* Database-level permissions and application-level authorization by `org_id`, role scopes.
* Foreign key constraints for referential integrity.

---

# 4) Realtime & Consistency

* **Realtime channels:** WebSocket connections for `matches:tournament_id`, `lots:auction_id`, `bids:lot_id` (Socket.io/native WebSockets).
* **Optimistic UI** for bids & score submissions.
* **Bid conflicts:** use **serializable transactions**; on write, validate `amount >= current + min_increment` or `== buy_now`. Reject with latest snapshot.
* **Soft-close:** when bid arrives within `soft_close_sec`, extend `closes_at` server-side; emit WebSocket event.
* **Swiss pairing:** deterministic function with tie-breakers (score bands, avoidance matrix). Store pairing seed for reproducibility.

---

# 5) Payments & Pricing

* **Event unlocks:** Stripe **Checkout Session**; webhooks store entitlement in `events.billing_json`.
* **Subscription (Org Pro):** Stripe **Customer Portal** link from settings.
* **Auctions:**

  * Option 1: record winners, **collect offline** (zero fees).
  * Option 2: send **Stripe Payment Link** per winner.

---

# 6) UX & Flows (LLM tasks with acceptance criteria)

## 6.1 Onboarding

* **Task:** Email sign-up, create org, choose plan (free).
* **Accept:** New user becomes org Owner; can create first event.

## 6.2 Event Creation

* **Task:** Create event (name, venue, dates), auto generate `event.code`, share QR.
* **Accept:** Event dashboard displays “Create Tournament / Create Auction”.

## 6.3 Tournament Wizard

* **Task:** Name → format → participants (import CSV or add on the fly) → seeding → rules (round count, win/draw points).
* **Accept:** Round 1 generated; “Print/Display Brackets” shows a read-only screen.

## 6.4 Match Ops (Staff)

* **Task:** Assign tables, start/finish matches, enter results, handle drops.
* **Accept:** Standings recompute; next round pairing is available; conflicts prevented.

## 6.5 Swiss Pairing Engine

* **Task:** Implement score-band pairing, avoid rematches; tie-breakers: Buchholz/SOS.
* **Accept:** Deterministic output given same inputs; passes rematch-avoidance tests.

## 6.6 Auction Setup

* **Task:** Create auction; bulk add lots (CSV), images to cloud storage (S3/R2).
* **Accept:** Lots list with status chips; preview bidder view.

## 6.7 Bidding Flow

* **Task:** Bidder joins via event code/QR; place bid, auto-bid max, buy-now; live updates.
* **Accept:** Cannot bid below min; soft-close extends closing time; winner resolved.

## 6.8 Exports & Receipts

* **Task:** PDF/CSV: standings, lots, winners; email receipts to winners.
* **Accept:** Files downloadable; emails logged.

## 6.9 Offline Staff Mode

* **Task:** Staff device caches event, players, matches, lots; queue ops when offline.
* **Accept:** On reconnect, queue syncs; conflicts surfaced (and guided resolution).

---

# 7) Sigma-UI usage on Web

* **Stack:** Vue 3 + Vite + **Sigma-UI** + Tailwind.
* **Install & config:** `npx sigma-ui init`, then add components via CLI (e.g., `npx sigma-ui add navigation-menu`). ([sigma-ui.dev][2])

**Component mapping (examples)**

* App shell: Sigma **Navigation Menu**, **Tabs**, **Breadcrumbs** for Event → Tournaments/Auctions. ([sigma-ui.dev][3])
* Cards, Modals, Table/List, Pagination for lots/matches.
* Toaster/Alerts for bid/status changes.
* Form primitives for wizards; Date/Time picker for `closes_at`.

**Design tokens to mirror in Flutter**

* Spacing scale, radius, elevation, font sizes, neutral palette based on Sigma-UI demo; reproduce as Flutter `ThemeData` so mobile feels native but coherent.

---

# 8) Flutter App (Android/iOS)

* **State mgmt:** Riverpod or Bloc.
* **Storage:** Hive (offline queue), HTTP client for API network calls.
* **Navigation:** GoRouter.
* **Theming:** Material 3 with custom tokens mirroring Sigma-UI look & feel. ([Flutter Documentation][4])
* **Features:** Event join, check-in, match entry (staff), bidder UI, push notifications, QR scanner.

---

# 9) Security & Compliance

* **Application-level authorization** per org/event; staff can mutate within event; players/bidders only their own records.
* **Audit log** for all admin/staff actions.
* **GDPR/UK compliance:** data export/delete, clear ToS & consent for email/push.
* **Rate limits** on bidding and match updates.

---

# 10) SEO (Web)

* SSR/Prerender on Vercel/CF Pages (or use prerender for marketing pages).
* Pages: `/`, `/pricing`, `/use-cases/clubs`, `/use-cases/pta-auction`, `/docs`, `/blog`.
* Structured data for events/auctions; Open Graph for share cards.

---

# 11) Milestones (with LLM-friendly tasks)

**M0 — Repo & Scaffolding (1–2 days)**

* Create mono-repo: `apps/web` (Vue + Sigma-UI), `apps/mobile` (Flutter), `apps/api` (Node.js/Python), `packages/shared` (schemas).
* Database setup + SQL schema migration v1.
* Stripe test keys; GitHub Actions.

**M1 — Auth & Org (2–3 days)**

* Email login; org create; member invites.
* JWT auth + role-based authorization.
* Acceptance: Owner can add Admin/Staff; non-members blocked.

**M2 — Events & Dashboard (2–3 days)**

* Event CRUD; code/QR; dashboard tiles.
* Acceptance: Staff can access only assigned event.

**M3 — Tournament Engine (1 week)**

* Entries import; Swiss + round-robin + single-elim; standings/exports.
* Realtime scoreboard view.

**M4 — Auction Engine (1 week)**

* Lots CRUD; bidding with soft-close; winner resolution; receipts.
* Realtime updates; anti-snipe window.

**M5 — Payments & Billing (2–3 days)**

* Event unlock via Checkout; Org Pro subscription.
* Webhooks update entitlements.

**M6 — Offline Staff Mode (3–4 days)**

* Local cache + op queue; conflict resolution UI.

**M7 — Polish, A11y, QA, Store (ongoing)**

* Accessibility pass (color contrast, focus traps).
* E2E scenarios (see §12).
* Play Store listing, web marketing pages.

---

# 12) Test Plan (happy paths & edge cases)

**Tournaments**

* Generate Swiss rounds with odd players (bye handling).
* Prevent rematches; force pairing if no valid alternatives.
* Score entry conflicts (two staff submit different scores).
* Drop mid-event and re-pair.

**Auctions**

* Rapid bids within last seconds (soft-close extension).
* Auto-bid max: higher auto-max should leapfrog and set new current.
* Buy-now at same moment as bid (buy-now wins; lot closes).

**Security**

* Bidder cannot view other bidders’ PII.
* Staff limited to their event.
* API authorization denies cross-org access (attempt direct API calls).

**Offline**

* Queue 20+ operations, reconnect, verify idempotent merges.

---

# 13) Analytics & KPIs

* DAU/WAU/MAU by org; events created; active lots; bids per minute last 15 min; matches completed.
* Conversion to Pro; event unlock ARPU.
* Abandonment at auction payment step.

---

# 14) Pricing (suggested)

* **Free:** 1 active event, 1 tournament, 10 lots, no soft-close.
* **Pro £15/mo:** unlimited events/tournaments/lots, soft-close, exports, custom branding, priority support.
* **Event-only unlock:** £9.99 per event (one-off), no branding.

---

# 15) Deliverables for the LLM Coder

1. **Database SQL**: schema + triggers for soft-close extension + indexes.
2. **REST API**: endpoints for secured operations (pairing, close\_lot, declare\_winner) with JWT auth.
3. **Web (Vue + Sigma-UI)**: event dashboard, tournaments screens, auctions screens, admin settings, public viewer pages.
4. **Flutter app**: event join, QR scan, staff ops (match entry, lot management), bidder flow.
5. **Theme kit**: token file that mirrors Sigma-UI spacing/radius/typography for Flutter.
6. **Stripe integration**: Checkout, webhook handlers, Customer Portal link.
7. **Docs**: runbook, pairing design note, soft-close spec, offline sync strategy.

---

# 16) Name & Domain

* **BracketBid.com** (or **bracketbid.app**) — strong keyword pairing.
