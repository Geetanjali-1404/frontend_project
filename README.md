# GoBeyond Travels

**Untold Indian Cultural & Heritage Gems** — a full-stack travel platform connecting conscious travelers with verified native guides, artisan guilds, and low-crowd heritage destinations across India.

## Live Deployments

- **Frontend (Vercel):** https://frontend-project-six-nu.vercel.app/
- **Backend API (Render):** https://frontend-project-2-way8.onrender.com/
- **Health Check:** https://frontend-project-2-way8.onrender.com/api/health

> Render's free tier sleeps after inactivity, so the first API request may take ~30–50 seconds to wake up.

---

## Features

- **Low-Crowd Discovery:** Browse off-beat Indian heritage sites with live crowd density indicators, multi-filter search, and an interactive cultural map.
- **Verified Local Guides:** Guide onboarding with government ID upload (`Multer`), admin verification queue, badge tiers, and trust scores (85% revenue share to guides).
- **Bookings & Payments:** Tour availability checks, booking creation/cancellation, and simulated Razorpay order/verification flow (85/15 guide/platform split).
- **Real-Time Updates:** Socket.io broadcasts for crowd density updates and notifications.
- **Community Reviews:** Verified traveler reviews, guide replies, and ratings hydrated from the backend API.
- **AI Heritage Assistant:** Built-in chat widget, itinerary generator, and destination review summarizer.
- **Graceful Fallback:** Frontend renders immediately using `assets/js/data.js` and transparently upgrades to live Render API data via `assets/js/api.js`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | HTML5, CSS3 (Flexbox, Grid, CSS Variables), Vanilla ES6+ JavaScript, Socket.io Client, SVG Icons |
| **Backend** | Node.js (>=18), Express.js, Prisma ORM, SQLite (configurable for PostgreSQL), Socket.io, JWT, bcryptjs, Multer, CORS, dotenv |
| **Hosting** | Vercel (static frontend + `/api/*` rewrite proxy), Render (Node web service via `render.yaml`) |

---

## Project Structure

```text
frontend_project/
├── index.html                  # Home landing page & search
├── destinations.html           # Explorer, crowd filters & interactive map
├── packages.html               # Curated expedition packages (static data.js)
├── become-guide.html           # Guide onboarding & ID upload
├── reviews.html                # Community reviews & submission modal
├── about.html                  # Mission & ethical travel charter
├── contact.html                # Contact form & FAQ accordion
├── auth.html                   # Sign In / Sign Up (JWT + RBAC)
├── admin.html                  # Admin metrics, guide verification & bookings
├── vercel.json                 # Vercel static config & /api/* proxy rewrite
├── render.yaml                 # Render backend deployment blueprint
├── assets/
│   ├── css/style.css           # Global responsive stylesheet
│   ├── images/                 # Destination, guide & traveler assets
│   └── js/
│       ├── api.js              # Unified API client, JWT, Socket.io & normalizers
│       ├── common.js           # Nav, modals, AI widget, bookings & Socket listener
│       ├── data.js             # Local fallback dataset
│       ├── home.js             # Home page (live API + fallback)
│       ├── destinations.js     # Destinations & map (live API + crowd overlay)
│       ├── reviews.js          # Reviews list & authenticated submit (live API)
│       ├── packages.js         # Packages filter & render
│       ├── auth.js             # Auth page handler
│       ├── guide-onboarding.js # Guide application FormData upload
│       └── contact.js          # Contact & FAQ logic
└── backend/
    ├── prisma/
    │   ├── schema.prisma       # User, GuideProfile, Destination, Booking, Payment, Review, CrowdData, Notification
    │   └── seed.js             # Sample heritage destinations, guides & users
    ├── src/
    │   ├── config/             # Environment & Prisma client
    │   ├── controllers/        # MVC route controllers (12 modules)
    │   ├── middleware/         # JWT auth, RBAC, Multer upload, error handler
    │   ├── routes/api.js       # Express API router
    │   ├── services/           # AI, Socket.io & trust score services
    │   └── server.js           # Express + Socket.io entry point (binds 0.0.0.0)
    ├── .env.example            # Environment variable template
    └── package.json
```

---

## API Overview

Base URL: `https://frontend-project-2-way8.onrender.com/api` (or `http://localhost:5000/api` locally)

| Group | Endpoints |
| :--- | :--- |
| **System** | `GET /health` |
| **Auth** | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `POST /auth/google` |
| **Destinations** | `GET /destinations`, `GET /destinations/:id`, `POST /destinations` *(Admin)* |
| **Guides** | `GET /guides`, `GET /guides/:id`, `POST /guides/apply` *(multipart)*, `PATCH /guides/:id/status` *(Admin)* |
| **Bookings** | `GET /bookings/availability`, `POST /bookings`, `GET /bookings`, `GET /bookings/:id`, `PATCH /bookings/:id/status`, `POST /bookings/:id/cancel` |
| **Crowd** | `GET /crowd`, `GET /crowd/:destinationId`, `POST /crowd/report` |
| **Reviews** | `GET /reviews/destination/:destinationId`, `POST /reviews` *(Auth)*, `POST /reviews/:id/reply` *(Guide/Admin)* |
| **Payments** | `POST /payments/create-order`, `POST /payments/verify`, `GET /payments/wallet` |
| **Recommendations & Routes** | `GET /recommendations`, `GET /routes/:destinationId`, `POST /routes/multi-stop` |
| **Notifications** | `GET /notifications`, `PATCH /notifications/:id/read` |
| **Admin** | `GET /admin/metrics`, `GET /admin/guides/pending`, `PATCH /admin/users/:id/block` |
| **AI** | `POST /ai/chat`, `POST /ai/itinerary`, `GET /ai/summarize/:destinationId` |

---

## Local Setup

```bash
# 1. Clone
git clone https://github.com/Geetanjali-1404/frontend_project.git
cd frontend_project

# 2. Setup & run backend (http://localhost:5000)
cd backend
cp .env.example .env      # On Windows PowerShell: Copy-Item .env.example .env
npm install
npm run setup             # Runs prisma generate, prisma db push & seed
npm run dev

# 3. Serve frontend (in a new terminal from the repo root)
python -m http.server 3000
# Open http://localhost:3000
```

When running on `localhost` / `127.0.0.1`, `assets/js/api.js` automatically targets `http://localhost:5000/api`. In production, it targets `https://frontend-project-2-way8.onrender.com/api` (and can be overridden anytime via `window.GOBEYOND_API_URL` or `localStorage.setItem('gobeyond_backend_url', '<url>')`).

---

## Environment Variables (`backend/.env`)

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_jwt_secret"
JWT_EXPIRES_IN="7d"
RAZORPAY_KEY_ID="rzp_test_..."
RAZORPAY_KEY_SECRET="rzp_test_..."
GEMINI_API_KEY=""
```

---

## Deployment & Verification

- **Frontend:** Connected to Vercel (`outputDirectory: "."`). `vercel.json` rewrites `/api/:path*` to `https://frontend-project-2-way8.onrender.com/api/:path*`.
- **Backend:** Deployed on Render using `render.yaml` (`rootDir: backend`, build: `npm install && npm run setup`, start: `npm start`, health check: `/api/health`, CORS enabled).

Quick verification:
```bash
curl https://frontend-project-2-way8.onrender.com/api/health
curl https://frontend-project-2-way8.onrender.com/api/destinations
```

In browser DevTools console on the live site:
```javascript
window.GoBeyondAPI.destinations.getAll().then(console.log);
```

---

## Author

**Geetanjali** — [@Geetanjali-1404](https://github.com/Geetanjali-1404)
