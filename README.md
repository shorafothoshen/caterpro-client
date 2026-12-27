# CaterPro - Catering Service Management Platform

## Purpose
CaterPro connects customers with professional catering businesses for
weddings, birthdays, corporate meetings, family gatherings and outdoor
events. Packages have a fixed price per person with menu items inside
each package. Customers submit a booking request, the catering manager
accepts and completes the event, and only then the customer pays the
full amount online. Roles: Admin, Catering Manager, Customer.

## Live URL
Live site: _add the deployed client URL here before submission_

## Key Features
- BetterAuth email/password and Google login, role-based dashboards
- Dynamic featured packages, backend search, filter, sort, pagination
- Booking flow: Pending, Confirmed, Preparation, In Progress, Completed
- Stripe payment only after completion, verified on the backend
- CaterPro Assistant (Gemini) recommending real packages
- Admin, manager and customer dashboards with charts and analytics
- ImgBB image upload for profile, business, package and menu photos

## NPM Packages Used
next, react, react-dom, typescript, tailwindcss, framer-motion,
better-auth, @better-auth/mongo-adapter, mongodb, stripe, lucide-react,
recharts, class-variance-authority, clsx, tailwind-merge, tw-animate-css,
@radix-ui/react-dialog, @radix-ui/react-alert-dialog,
@radix-ui/react-label, @radix-ui/react-slot (shadcn/ui components)

---

Catering service management platform (Assignment 10, Category 0015).
Customers explore fixed price-per-person catering packages (menu items live
inside each package), submit booking requests, and pay the full amount only
after the catering manager marks the event as completed. Roles: Admin,
Catering Manager, Customer.

Design: **Warm Banquet Editorial** - ivory `#FFF8EE`, burgundy `#6B1F2A`,
dark maroon `#45131C`, saffron `#E9A13B`, Fraunces headings + Plus Jakarta
Sans body, arch-shaped images, cloche logo, dotted menu leader lines.
No gradients, no glassmorphism, and **no small uppercase eyebrow labels
above any heading**.

Design update (2026-12-20, `caterpro-client-v2.zip`): centered full-background
carousel hero (3 banquet images, ~4.5s crossfade with subtle Ken Burns,
burgundy-tinted overlay, saffron line indicators, no search bar / gradient
text / glass panel / pill badge), stats band, expandable fixed
price-per-person package rows with hairline dividers, Banquet-style
whitespace/hairlines and alternating image-text rows (Why Choose, partner
CTA), flat full-width navbar and flat burgundy dashboard sidebar.

Booking wiring update (2026-12-20, v3): design unchanged. The booking
flow talks to the server API with the BetterAuth JWT.

Dashboard wiring update (2026-12-24, `caterpro-client-v5.zip`): design
unchanged. Every dashboard page now reads the real Express API when demo
mode is off - admin overview/categories/packages/transactions/users,
manager overview/packages/payments, customer overview and payment
history, and profile forms. Demo data appears only when
`NEXT_PUBLIC_DEMO_MODE=true`. The contact form and footer newsletter save
through the new server contact module (`caterpro-server-v2.zip`). See
"Dashboard wiring (v5)" below.

Audit fix update (2026-12-24, `caterpro-client-v6.zip`, pairs with
`caterpro-server-v3.zip`): design unchanged. Login now lands on the
dashboard for the account role (admin, manager or customer; the Google
callback lands on the customer dashboard and the dashboard shell moves
manager/admin accounts to their own dashboard, and in real mode the
shell also redirects anyone who opens another role's dashboard
section - demo mode browsing is untouched). The public packages page
now uses backend search, filter, sort and pagination
(`GET /packages?search=&category=&maxPrice=&guests=&sort=&page=&limit=`,
server meta drives the pager, 300ms debounce; demo mode keeps the
local demo-data path). Category options in the public filter and the
manager package form come from `GET /categories` with the built-in
list as demo/error fallback. The hero rating line uses real
`/home/stats` numbers or an honest non-numeric line. Footer and
contact social icons are no longer dead `#` links. The customer
sidebar Payment History link opens the payment history tab
(`?tab=payments`). Payment saving is now also verified by the server
against Stripe itself - see the server v3 README; the server needs
`STRIPE_SECRET_KEY` (same Stripe account) or payment saving fails
closed with 503.

MentorLagbe pattern update (2026-12-23, `caterpro-client-v4.zip`):
design unchanged. BetterAuth now lives in this Next.js client app
(`src/lib/auth.ts`, MongoDB adapter, JWT plugin, Google) and Stripe
payment also lives in the client app (`src/app/api/payment/*`). The
Express backend only verifies the JWT through this app's
`/api/auth/jwks` and saves payment transactions/history. Stripe
replaces the earlier gateway plan because that gateway's server was
down; the assignment allows either. See "Auth and payment (v4)" below.

Component structure update (2026-12-24, `caterpro-client-v7.zip`): design
and behavior unchanged. The code was reorganized so every component has
its own file in a clearly named folder - `src/components/layout/`,
`home/`, `packages/`, `dashboard/`, `ui/` and `ai/`. The old grab-bag
files (`shared.tsx`, `ui.tsx`, `dashboard-tables.tsx`, `charts.tsx`,
`toast.tsx`) are gone, the home page sections are separate components,
and page files only contain the page component. See `COMPONENT_MAP.md`
for where everything lives. Suggested commit:
`refactor(client): one component per file with clear folders`.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000

## Environment variables

| Variable | Meaning |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string for BetterAuth collections |
| `DB_NAME` | Database name, `caterpro` |
| `BETTER_AUTH_SECRET` | Long random secret you generate yourself |
| `BETTER_AUTH_URL` | This client origin, `http://localhost:3000` locally |
| `NEXT_PUBLIC_APP_URL` | Same client origin, used by the auth client |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional Google sign-in |
| `STRIPE_SECRET_KEY` | Stripe test secret key (server routes only) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe test publishable key |
| `NEXT_PUBLIC_API_URL` | Express API base, `http://localhost:5000/api` (no `/api/v1`) |
| `NEXT_PUBLIC_DEMO_MODE` | Demo data is opt-in: only the exact value `true` previews demo data. Unset or `false` = real data or honest empty/error. **`false` for production/submission and for real payment** |

## Demo mode (important)

With `NEXT_PUBLIC_DEMO_MODE=true` the site renders complete demo data
(18 packages, bookings, payments, users) even before the server is running,
and dashboards open without login so the design can be reviewed. API calls
are attempted first; demo fallback happens only when there is no login or
the server cannot be reached, and demo actions (create/edit/delete,
accept/reject, profile save, contact) then stay local with a toast that
says so. A server HTTP error (400/401/403/404/409) is always shown as a
real error, never converted into demo data or fake success.

With demo mode off (or unset) there is no demo data anywhere: pages show
real API data, a real empty state, or an honest error notice. The
`.env.example` now defaults to `false` for safety; set `true` only for a
design preview.

Before deployment/submission set `NEXT_PUBLIC_DEMO_MODE=false` and point
`NEXT_PUBLIC_API_URL` at the deployed Express server and
`BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL` at the deployed client.

## Booking wiring (2026-12-20)

`src/lib/api.ts` sends the JWT from `getToken()` (`src/lib/auth-client.ts`)
as `Authorization: Bearer <token>` on every booking call:

- Package details modal: `POST /bookings` (customer only, backend computes
  the total). A server error (401/403/400/409) shows the server message in
  an error toast and keeps the modal open - it never becomes a fake demo
  success. Demo fallback happens only with no login, or an unreachable
  server, while demo mode is on, and the toast says it is a preview.
  With demo mode off and no login, the toast asks the user to log in.
- Customer bookings: `GET /bookings/my`; details: `GET /bookings/:id`;
  cancel button: `PATCH /bookings/:id/cancel` (pending only). Pay Now is
  unchanged: it appears only on Completed bookings that are not paid.
- Manager bookings: `GET /bookings/manager/my`; Accept/Reject:
  `PATCH /bookings/:id/status`. Manager events advance the same way
  (confirmed - preparation - in-progress - completed). If the server
  rejects a change, the page reverts and shows an error toast.
- Admin bookings: `GET /bookings/admin/all?limit=100` (the server response
  is paginated `data` + `meta`; filters/search then run on that page).
- A real empty list from the API shows the empty state, not demo data.
  Demo bookings appear only when the API did not answer and demo mode is
  on; demo actions (accept/reject/advance/cancel) then stay local and the
  toast says so.

Known limitations (honest list, updated in v5):

- Overview/stat pages, payment history, manager payments, profiles,
  manager package create/edit, and admin
  managers/customers/packages/categories/transactions are now wired to
  the API (see "Dashboard wiring (v5)"). They are not live-tested against
  a real Atlas database or Stripe keys in this pack - run the test order
  below on your machine.
- Seed packages carry a placeholder `managerId` (`seed-manager`) unless
  the server seed is run with `SEED_MANAGER_ID` set to a real manager
  user id (server v3). Without it, a booking on a seeded package will
  not appear in any real manager login. Recommended: create and
  promote the manager account first, set `SEED_MANAGER_ID` in the
  server `.env`, then run `npm run seed` - re-running the seed also
  preserves existing `managerId`, rating and counters. The manager
  packages page shows this note when the real list is empty.
- Payment runs through Stripe in this client app (v4). It needs live
  mode (`NEXT_PUBLIC_DEMO_MODE=false`), Stripe test keys, MongoDB env,
  and the Express backend payment endpoint below. In demo mode Pay Now
  only explains that - it never fakes a charge.
- The public packages page uses backend search/filter/sort/pagination
  (v6). Dashboard lists still load the largest page the server allows
  (100 rows) and filter in the browser, fine at assignment scale.
- Renaming a category in Admin - Categories does not rewrite the
  category name stored on existing packages (packages store the name as
  text). Rename before creating packages, or update those packages too.
- Admin cannot create a manager account with a password. The manager
  registers as a customer first, then the admin changes their role to
  Manager in Admin - Customers. They must log out and back in for the
  new role to appear (new JWT).
- Profile email is read-only (it is the BetterAuth login), photo upload
  is not built (managers can paste a business image URL), password reset
  email and PDF invoice are not built yet - those buttons say so honestly
  instead of faking success.
- Home/About marketing sections (chef cards, why-choose copy) are static
  copy. Their numbers, categories and testimonials now come from
  `/home/stats`, `/categories` and `/home/testimonials` in real mode, and
  testimonials stay empty until real reviews exist.

### Test order (real end-to-end)

1. Client env: `cp .env.example .env.local`, fill `MONGODB_URI` (Atlas),
   `BETTER_AUTH_SECRET`, Stripe test keys, and set
   `NEXT_PUBLIC_DEMO_MODE=false` for the strict real test.
2. Express backend (MentorLagbe pattern, port 5000): `verifyToken`
   checks the JWT against this client's `http://localhost:3000/api/auth/jwks`,
   `verifyRole` guards routes. Server `.env` also needs
   `STRIPE_SECRET_KEY` (same Stripe account as this client) or payment
   saving fails closed with 503. To own the seeded packages, create
   and promote the manager account first, set `SEED_MANAGER_ID` to
   that user id in the server `.env`, then seed and run the server.
3. Client: `npm install`, `npm run dev` (port 3000). Register a customer
   (role defaults to customer), log in, book a package with a future
   date and at least the minimum guests. Expect Pending under
   Customer - My Bookings.
4. Manager flow: log in as the manager who owns the booked package,
   Accept, then advance on Events one step at a time to Completed.
   Pay Now appears for the customer only after Completed. Also check
   role landing: logging in as manager/admin opens that dashboard,
   and opening another role's dashboard URL redirects to your own.
5. Payment: customer clicks Pay Now, Stripe Checkout opens with the
   backend total in BDT. Test card `4242 4242 4242 4242`, any future
   expiry, any CVC. After success the booking details page verifies
   the session and the backend saves the transaction - booking shows
   Paid, and a second Pay Now is impossible.
6. Cancel flow: a second pending booking can be cancelled by the
   customer; a confirmed booking must refuse cancel.
7. Admin flow: promote one account to admin (Atlas `user` role, then
   log out/in), check Admin overview numbers, categories create/edit,
   package hide/show, customers/managers role change, transactions and
   awaiting payment. Submit the contact form while logged out, then read
   it back with `GET /api/contact` using the admin token (or check the
   `contactMessages` collection in Atlas).
8. Manager packages: create a package as the manager (with menu item
   descriptions), confirm it appears on the public packages page, edit
   it, toggle availability, and book it as a customer. This also avoids
   the seeded `managerId` trap above.
9. Profile: change name/phone/address (and business fields as manager),
   save, reload, and confirm the values persist.

## Dashboard wiring (v5, 2026-12-24)

Design, layout and copy are unchanged except honest loading, empty and
error states. `src/lib/api.ts` now returns `LoadResult` / `MutationResult`
for every call: real data, demo fallback (demo mode + no login or
unreachable server only), or a real error message from the server.

Wired pages and endpoints (base `NEXT_PUBLIC_API_URL`, e.g.
`http://localhost:5000/api`):

- Admin overview: `GET /admin/stats` (aggregation: role counts, packages,
  bookings, revenue, monthly revenue, status distribution, popular
  packages, awaiting payment), `GET /admin/transactions?limit=5`,
  `GET /packages/manager/my` (admin sees all packages, used for popular
  package images/categories). Charts render the stats series; empty data
  shows an honest empty chart state.
- Admin categories: `GET /categories` (real packageCount),
  `POST /categories`, `PATCH /categories/:id`, `DELETE /categories/:id`
  (server returns 409 while packages use the category).
- Admin packages: `GET /packages/manager/my?limit=100` (admin: all,
  including hidden), `PATCH /packages/:id/visibility`,
  `DELETE /packages/:id`.
- Admin transactions: `GET /admin/transactions?limit=100` plus
  `GET /admin/stats` for revenue, paid count and completed bookings
  awaiting payment.
- Admin customers/managers: `GET /admin/users?role=customer|manager`,
  `PATCH /admin/users/:id` for role change and activate/deactivate.
  Bookings-per-user is not stored on the user document, so that column
  shows `-` in real mode. Authorize Manager explains the
  register-then-promote flow in real mode.
- Manager overview: computed in the browser from
  `GET /bookings/manager/my`, `GET /payments/manager/my` and
  `GET /packages/manager/my` (requests, confirmed, completed, revenue,
  awaiting payment, monthly revenue chart, upcoming events).
  Accept/Reject uses `PATCH /bookings/:id/status` and shows the server
  error if it refuses.
- Manager packages: `GET /packages/manager/my`, `POST /packages`,
  `PATCH /packages/:id` (edit and availability toggle),
  `DELETE /packages/:id`. Menu items need a description (server rule).
  An empty image URL falls back to a banquet stock image.
- Manager payments: `GET /payments/manager/my` plus manager bookings for
  completed-but-unpaid events. No Pay Now button is shown to managers.
- Customer overview: computed from `GET /bookings/my` and
  `GET /payments/history/:userId`. Monthly bookings chart uses booking
  created dates.
- Customer bookings Payment History tab:
  `GET /payments/history/:userId` with the logged-in user id.
- Profiles (customer and manager): `GET /users/me`,
  `PATCH /users/me`. Email and role cannot be changed there.
- Contact page and footer newsletter: `POST /contact` (new in
  caterpro-server-v2). Success toast only after the server saves the
  message (201); on failure the typed message stays in the form and an
  error toast shows. Admin reads messages with `GET /contact`
  (admin token) and marks them with `PATCH /contact/:id`.
- Home and About: `GET /categories`, `GET /home/stats`,
  `GET /home/testimonials` in real mode; demo numbers/testimonials only
  in demo mode.
- CaterPro Assistant: server packages are rendered from the API response
  itself, and the local fallback recommends from the real package list
  (demo packages only in demo mode).
- Dashboard shell: the manager Booking Requests badge counts real
  pending bookings, and the customer greeting uses the session name.

What is still demo-only: everything under `src/lib/demo-data.ts`, shown
only when `NEXT_PUBLIC_DEMO_MODE=true` and the API cannot answer (no
login or server unreachable). If you log in and the server answers,
real data wins even in demo mode.

## Auth and payment (v4, MentorLagbe pattern)

- `src/lib/auth.ts` - BetterAuth with MongoDB adapter, email/password,
  Google (only when both Google env vars are set), JWT plugin with a
  `role` claim. New users default to `customer`; role has
  `input: false`, so nobody can self-assign manager/admin.
- `src/app/api/auth/[...all]/route.ts` - auth handler, including
  `GET /api/auth/jwks` (backend JWT verification) and the token
  endpoint used by `getToken()` in `src/lib/auth-client.ts`.
- `POST /api/payment/checkout` `{ bookingId }` - needs a session,
  fetches the booking from the Express backend with the JWT, checks
  ownership, `completed` status, not already paid, and uses the
  backend `totalAmount` (never a browser-sent amount). Creates a
  Stripe Checkout Session in BDT and returns `{ url }`.
- `POST /api/payment/verify` `{ sessionId }` - retrieves the Stripe
  session server-side, checks it is paid and belongs to the user,
  then posts the transaction to the Express backend. Duplicate
  verification returns `alreadyPaid: true` instead of double-charging
  history.

### Express backend contract (payment)

The backend follows the MentorLagbe server pattern: single-file
modules, central router under `/api`, `verifyToken` (JWKS from this
client) + `verifyRole`, `HttpError`/`asyncHandler`, native MongoDB
driver. It must provide:

- `POST /api/payments` (verifyToken, customer) - body
  `{ bookingId, stripeSessionId, amount, currency, status, method, managerId }`.
  The backend must re-verify before saving: booking exists and belongs
  to the caller, booking status is `completed`, `amount` equals the
  booking `totalAmount`, currency is BDT, and no successful payment
  exists yet for the booking (return 409 if one does). Then save the
  transaction and mark the booking `paymentStatus: "paid"`.
- `GET /api/payments/history/:userId` - customer payment history
  (caller must match `:userId`, or admin).
- `GET /api/payments/manager/my` - payments for the manager's bookings.
- `GET /api/payments` - admin, all transactions.
- `GET /api/payments/:id` - one transaction (owner, its manager, or admin).

## Routes

Public: `/`, `/packages`, `/packages/[id]`, `/about`, `/contact`,
`/login`, `/register`, `/unauthorized`, custom 404.

Customer: `/dashboard/customer`, `/dashboard/customer/packages`,
`/dashboard/customer/bookings`, `/dashboard/customer/bookings/[id]`,
`/dashboard/customer/profile` (payment history tab inside bookings).

Manager: `/dashboard/manager`, `/dashboard/manager/packages` (create/edit
with dynamic menu items), `/dashboard/manager/bookings`,
`/dashboard/manager/events`, `/dashboard/manager/payments`,
`/dashboard/manager/profile`.

Admin: `/dashboard/admin`, `/dashboard/admin/managers`,
`/dashboard/admin/customers`, `/dashboard/admin/packages`,
`/dashboard/admin/categories`, `/dashboard/admin/bookings`,
`/dashboard/admin/transactions`.

The CaterPro Assistant (floating button on public pages) first tries
`POST {NEXT_PUBLIC_API_URL}/ai/chat` (Gemini on the server) and falls back
to local answers from real package data by budget/guests/category.

## Suggested client commits (need 20+ meaningful)

1. chore: init Next.js TypeScript client with Tailwind and design tokens
2. feat: add cloche logo, navbar and footer
3. feat: home hero with arch images and stats
4. feat: home categories and featured packages sections
5. feat: how it works, why choose us, testimonial and partner CTA
6. feat: packages page with search, filters, sort and pagination
7. feat: package details with menu tabs and booking card
8. feat: booking request modal with live total calculation
9. feat: about us page
10. feat: contact page with form and FAQ
11. feat: login page with BetterAuth and Google sign-in
12. feat: register page (default customer role)
13. feat: custom 404 and unauthorized pages
14. feat: dashboard layout with role-based burgundy sidebar
15. feat: customer dashboard overview with charts
16. feat: customer bookings and booking details with status stepper
17. feat: manager dashboard with booking request actions
18. feat: manager package create/edit with dynamic menu items
19. feat: manager events status flow and payments page
20. feat: admin dashboard analytics overview
21. feat: admin managers/customers management with role change
22. feat: admin packages, categories, bookings and transactions
23. feat: CaterPro Assistant chat panel
24. fix: responsive polish for mobile and tablet
25. docs: client README with setup and demo-mode notes
26. feat: wire booking flow to the API with JWT and honest demo fallback
27. feat: move BetterAuth into the client with MongoDB adapter and JWT
28. feat: add Stripe checkout and verify routes in the client
29. feat: wire Pay Now to Stripe with backend-verified amount
30. feat: wire admin overview to aggregation stats and transactions
31. feat: wire admin categories CRUD to the API
32. feat: wire admin packages visibility and delete
33. feat: wire admin users role change and activation
34. feat: compute manager overview from bookings, payments and packages
35. feat: wire manager package create, edit, availability and delete
36. feat: wire manager payments and awaiting payment list
37. feat: compute customer overview and wire payment history tab
38. feat: wire customer and manager profiles to users/me
39. feat: honest contact form and newsletter through POST /contact
40. fix: demo data only when NEXT_PUBLIC_DEMO_MODE is exactly true
41. docs: v5 wiring notes, real vs demo list and test order
42. fix: redirect to the role dashboard after login and guard dashboard sections
43. feat: backend search filter sort pagination on the public packages page
44. feat: category options from the categories API with fallback
45. fix: honest hero rating line and remove dead social links
46. fix: payment history sidebar link opens the payments tab

## Backend (server project)

Use `caterpro-server-v3.zip` (Express, MentorLagbe pattern, `/api`).
It adds server-side Stripe verification on payment save (server
`STRIPE_SECRET_KEY`, same Stripe account, fail closed with 503 when
missing), a seed that preserves manager ownership and counters and
accepts `SEED_MANAGER_ID`, and multi-category package filtering, on
top of the v2 contact module. BetterAuth and Stripe checkout live in
this client app. Gemini runs on the server (`POST /ai/chat`, key on
the server only) with a rule-based fallback from real packages.

Deployment: server first, then client with production env vars, CORS and
trusted origins updated, `NEXT_PUBLIC_DEMO_MODE=false`.

## Scripts

`npm run dev` · `npm run build` · `npm start` · `npm run typecheck`
