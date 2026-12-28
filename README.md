# CaterPro - Catering Service Management Platform

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![React](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-components-black)
![BetterAuth](https://img.shields.io/badge/BetterAuth-auth-111111)
![Stripe](https://img.shields.io/badge/Stripe-payments-635bff)
![MongoDB](https://img.shields.io/badge/MongoDB-database-47a248)

CaterPro is a full-stack catering service management platform that connects
customers with professional catering businesses in Bangladesh. Every package
has a fixed price per person and its complete menu inside the package - there
is no quotation or negotiation step. A customer submits a booking request,
the catering manager accepts it and runs the event through a clear status
workflow, and only after the event is completed does the customer pay the full
amount online through Stripe. The payment is verified again on the backend
before the booking is marked as Paid.

The platform serves three roles - Admin, Catering Manager and Customer - each
with its own protected dashboard, and includes a Gemini powered assistant that
recommends real packages from the platform.

## Live Site

- Live URL: `TODO - add the deployed client URL here after deployment`
- API Server: `TODO - add the deployed server URL here after deployment`

## Screenshots

| Home | Packages |
| --- | --- |
| ![Home page](docs/screenshots/home.png) | ![Packages page](docs/screenshots/packages.png) |

| Package Details | Customer Dashboard |
| --- | --- |
| ![Package details](docs/screenshots/package-details.png) | ![Customer dashboard](docs/screenshots/customer-dashboard.png) |

| Manager Dashboard | Admin Dashboard |
| --- | --- |
| ![Manager dashboard](docs/screenshots/manager-dashboard.png) | ![Admin dashboard](docs/screenshots/admin-dashboard.png) |

## Key Features

### Public Pages

- Animated home page with a full-background carousel hero, live platform
  statistics, popular categories, featured packages, how-it-works steps,
  why-choose section, customer testimonials from verified bookings and a
  partner call to action.
- Packages page with backend search by name, category filter, price range
  filter, guest count filter, sorting (price low to high, price high to low,
  highest rated) and pagination - all handled through API query parameters.
- Package details page with photos, category, fixed price per person, minimum
  guests, the complete included menu grouped by menu category, manager and
  business information, ratings and a live total calculator.
- About and Contact pages; the contact form saves messages to the database.
- Custom 404 and unauthorized pages, loading skeletons and meaningful empty
  states across the site.

### Customer

- Register and sign in with email and password or Google. New accounts are
  always Customers - nobody can self-assign a Manager or Admin role.
- Book a package with event date, location, guest count and special
  instructions. The total is calculated on the backend as
  price per person x guest count.
- Track every booking through Pending, Confirmed, Preparation, In Progress
  and Completed, cancel a pending request, and pay the full amount only after
  the event is Completed.
- Payment history with transaction records, profile management with photo
  upload, and a star rating with review after a completed and paid booking.

### Catering Manager

- Dashboard overview with package count, booking requests, confirmed and
  completed events, revenue received and completed bookings awaiting payment,
  with monthly revenue and booking status charts.
- Create, edit and delete catering packages with menu items created inside
  each package, including photo uploads for the package and every dish.
- Accept or reject booking requests and move confirmed events through the
  status workflow. Managers can never change the price and can never mark a
  booking as Paid manually.
- Payments and revenue page with successful transactions and awaiting payment
  totals, plus a business profile page.

### Admin

- Platform overview with customers, managers, packages, bookings, completed
  events and total revenue, powered by MongoDB aggregation analytics.
- Manage catering managers (authorize, activate, deactivate, view packages
  and booking counts) and customers (search, role change).
- Manage all packages (search, filter, visibility, remove), full category
  CRUD with images, all bookings with status and payment filters, and a
  transactions page with platform revenue and awaiting payment bookings.

### CaterPro Assistant (AI)

- A Gemini powered chat assistant available across the site. It answers from
  the real packages stored on the platform - real names, real prices and
  correct guest-count math - and links directly to the recommended package.
  It never invents prices or availability.

### Payments

- Stripe Checkout with a dynamic price built from the actual booking total in
  BDT, so every booking pays its own exact amount.
- Payment opens only for Completed bookings, is a single full payment, and
  duplicate payment is blocked.
- The backend re-verifies the Stripe session (paid status, amount, currency
  and booking metadata) before saving the transaction and marking the booking
  as Paid. The browser never decides the amount or the paid status.

## How the System Works

```text
Customer explores packages
        |
        v
Booking request submitted  --->  Pending
        |
        v
Manager accepts            --->  Confirmed -> Preparation -> In Progress
        |
        v
Event delivered            --->  Completed (Awaiting Payment)
        |
        v
Customer pays with Stripe  --->  Backend verifies session with Stripe
        |
        v
Booking marked Paid, transaction saved, review opens
```

Business rules enforced by the system:

- **Fixed pricing:** total amount = fixed price per person x guest count,
  calculated and stored by the backend. The frontend cannot change it.
- **Minimum guests:** the platform minimum is 20 guests; if a package sets a
  higher minimum, the package minimum applies.
- **No duplicate active orders:** a customer cannot order the same package
  again while an earlier booking for it is still active (Pending, Confirmed,
  Preparation or In Progress). The API returns an "already ordered" message.
  Ordering again is allowed after completion or cancellation.
- **Pay after service:** there is no advance payment and no partial payment.
  Pay Now appears only on Completed bookings.
- **Verified payment only:** only a backend-verified Stripe session can mark
  a booking as Paid. Managers and admins cannot mark payment manually.
- **Role based access:** BetterAuth issues a JWT carrying the user role. The
  Express server verifies the token through JWKS and named role middlewares
  (`verifyCustomer`, `verifyManager`, `verifyAdmin`) protect every private
  API route. Wrong-role dashboard access redirects to an unauthorized page.
- **Manager approval:** registration always creates a Customer. Catering
  managers are authorized by the admin.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui components (Radix UI), Framer Motion |
| Icons and charts | Lucide React, Recharts |
| Authentication | BetterAuth with MongoDB adapter, Google OAuth, JWT plugin |
| Database | MongoDB (native driver), database name `CaterPro` |
| Payments | Stripe Checkout (dynamic price data, BDT) |
| Image uploads | ImgBB through a server-side upload route |
| AI assistant | Google Gemini, called from the Express server |
| Backend API | Express 5 + TypeScript server (separate repository) |

## Pages and Routes

| Route | Page | Access |
| --- | --- | --- |
| `/` | Home | Public |
| `/packages` | All catering packages with search and filters | Public |
| `/packages/[id]` | Package details with menu and booking | Public |
| `/about` | About CaterPro | Public |
| `/contact` | Contact form | Public |
| `/login`, `/register` | Sign in and registration | Public |
| `/dashboard/customer` | Customer overview | Customer |
| `/dashboard/customer/bookings` | My bookings | Customer |
| `/dashboard/customer/bookings/[id]` | Booking details and payment | Customer |
| `/dashboard/customer/packages` | Explore packages | Customer |
| `/dashboard/customer/profile` | Customer profile | Customer |
| `/dashboard/manager` | Manager overview | Manager |
| `/dashboard/manager/packages` | Manage packages and menus | Manager |
| `/dashboard/manager/bookings` | Booking requests | Manager |
| `/dashboard/manager/events` | Confirmed events workflow | Manager |
| `/dashboard/manager/payments` | Payments and revenue | Manager |
| `/dashboard/manager/profile` | Business profile | Manager |
| `/dashboard/admin` | Admin overview and analytics | Admin |
| `/dashboard/admin/managers` | Manage catering managers | Admin |
| `/dashboard/admin/customers` | Manage customers | Admin |
| `/dashboard/admin/packages` | Manage all packages | Admin |
| `/dashboard/admin/categories` | Category management | Admin |
| `/dashboard/admin/bookings` | All bookings | Admin |
| `/dashboard/admin/transactions` | Platform transactions | Admin |
| `/unauthorized` | Access denied page | Signed-in users |

## Project Structure

```text
caterpro-client/
|-- docs/
|   `-- screenshots/          README screenshots
|-- public/                   Static assets
|-- src/
|   |-- app/
|   |   |-- (public)/         Home, packages, package details, about, contact
|   |   |-- (auth)/           Login and register
|   |   |-- api/              BetterAuth handler, Stripe checkout and
|   |   |                     verify routes, ImgBB upload route
|   |   |-- dashboard/        Customer, manager and admin dashboards
|   |   `-- unauthorized/     Access denied page
|   |-- components/
|   |   |-- ai/               CaterPro Assistant chat
|   |   |-- dashboard/        Dashboard shell and shared dashboard pieces
|   |   |-- home/             Home page sections
|   |   |-- layout/           Navbar, footer and page layout
|   |   |-- packages/         Package cards, filters and booking modal
|   |   `-- ui/               shadcn/ui components
|   |-- lib/                  Auth config, API helpers, Stripe helper,
|   |                         formatters, constants and shared types
|   `-- types/                Shared TypeScript types
|-- components.json           shadcn/ui configuration
|-- next.config.ts
|-- package.json
`-- tsconfig.json
```

Components follow a one-component-per-file rule inside clearly named folders,
so every piece of the interface is easy to find.

## Getting Started

### Prerequisites

- Node.js 20 or newer
- A MongoDB database (MongoDB Atlas recommended), database name `CaterPro`
- The CaterPro server running (see the server repository)
- Stripe account (test keys are enough for development)
- Google OAuth credentials for Google sign-in
- ImgBB API key for image uploads

### Installation

```bash
git clone <client-repository-url>
cd caterpro-client
npm install
```

### Environment Variables

Create a `.env` file in the project root. Only the variable names are listed
here - never commit real values.

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (the code also accepts `MONGODB_DATABASE_URI`) |
| `BETTER_AUTH_SECRET` | Secret used by BetterAuth to sign sessions and tokens |
| `BETTER_AUTH_URL` | Base URL of this client, for example `http://localhost:3000` |
| `NEXT_PUBLIC_APP_URL` | Public base URL of the client |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express API, for example `http://localhost:5000/api` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `STRIPE_SECRET_KEY` | Stripe secret key used to create Checkout sessions. The server must use the same account key to verify payments |
| `IMAGEBB_API_KEY` | ImgBB key for image uploads, used only in the server-side upload route |

### Run the Project

Start the server first, then the client:

```bash
npm run dev
```

The client runs at `http://localhost:3000` and expects the API at
`NEXT_PUBLIC_API_URL`.

Other scripts:

```bash
npm run build       # production build
npm run start       # run the production build
npm run lint        # ESLint
npm run typecheck   # TypeScript check
```

## Demo Accounts

Passwords are shared separately with the submission and are not stored in this
repository.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `shorafot@admin.com` | Shared separately |
| Catering Manager | `farhan@gmail.com` | Shared separately |
| Customer | `nusrat.customer@example.com` | Shared separately |

## API Integration

All business data comes from the Express API - there is no demo or fake data
in the client. When data is loading the interface shows skeletons, when a list
is empty it shows a meaningful empty state, and an error with retry appears
only when the server is unreachable. Authenticated requests send the
BetterAuth JWT as a Bearer token, and the server answers with a consistent
`{ success, message, data }` envelope.

## Deployment Notes

- Deploy the server first, then the client, then update the server
  `CLIENT_URL` with the live client URL and redeploy the server. The server
  needs the client URL for CORS and for verifying login tokens through JWKS;
  without it, sign-in can succeed while API calls return 401.
- Set every environment variable above on the hosting platform. The Stripe
  secret key must be the same account key in both the client and the server.
- Add the live client URL to the Google OAuth authorized redirect URIs.
- After deployment, replace the Live URL placeholders at the top of this file.

## Design

Warm Banquet Editorial - ivory background, burgundy and saffron accents,
Fraunces display headings with Plus Jakarta Sans body text, arch-shaped
imagery and a flat navbar and dashboard sidebar. The identity is deliberately
different from the author's previous project.

## Author

**SHORAFOT HOSHEN** - CaterPro, Assignment 10 (Category 0015).
