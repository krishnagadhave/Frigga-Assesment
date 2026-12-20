# SAHYADRI X — Sahyadri Trails & Trek Safety Platform

**SAHYADRI X** is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) platform built for Pune and Maharashtra's Sahyadri forts and trails.

### Problem Statement
Planning a weekend trek around Pune usually means juggling fragmented WhatsApp groups, outdated travel blogs, uncertain pickup timings, and last-minute weather or Forest Department surprises. **SAHYADRI X** brings trek discovery, booking, live ground updates, and safety advisories into a single clean workflow.

---

## Features & Functionality
- **Verified Weekend Trek Bookings:** Browse 8 curated Sahyadri trails (Rajgad, Sinhagad, Torna, Lohagad, Visapur, Harishchandragad, Kalsubai, Andharban) with difficulty, elevation, distance, duration, upcoming weekend dates, live seat availability, and fixed **Pune pickup points** (Swargate, FC Road, Wakad, Pune Station, etc.).
- **Atomic Seat Reservation & Cancellations:** Booking validates trail safety status, batch date, pickup point, and reserves seats atomically in MongoDB (`$expr` + `$inc`) to prevent overbooking. Cancelling a booking releases seats back into the pool.
- **GPS-Based Nearby Trail Discovery:** Uses the browser Geolocation API (with graceful fallback to Pune City Center `18.5204, 73.8567`) backed by a **MongoDB `2dsphere` geospatial index** (`$geoNear`) to sort trails by exact distance in kilometers.
- **Live Trail Condition Feed (Twitter-style):** Authenticated trekkers post short (≤280 char) condition updates tagged by trail, condition (`clear`, `foggy`, `crowded`, `slippery`, `rain`, `parking`, `closed`), and crowd level, plus helpful likes and delete-own controls.
- **Weather & Forest Safety Alerts:** Displays active Forest Dept, weather, route, and crowd alerts sorted by severity (`critical`, `warning`, `advisory`, `info`). Trail detail pages also fetch live weather via **Open-Meteo** with caching, timeout protection, and an estimated fallback if offline.
- **JWT Authentication:** Register/login/logout with `bcryptjs` password hashing, signed JWT tokens, rate-limited auth routes, and a seeded reviewer demo account.

---

## Technologies Used
| Layer | Stack |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, React Router 6, Lucide React, custom CSS design system |
| **Backend** | Node.js 22 (ESM), Express 4, Zod validation, Helmet, CORS, Morgan, Express Rate Limit |
| **Database** | MongoDB 8.0 + Mongoose 8 (`2dsphere` geospatial index, text/compound indexes) |
| **Auth** | `jsonwebtoken` (JWT) + `bcryptjs` |
| **Weather API** | Open-Meteo (keyless) with safe offline fallback |
| **Testing** | Node.js built-in test runner (`node:test`, `node:assert`) + `supertest` |

---

## Application Architecture

```mermaid
flowchart LR
    U[Browser / React Client] -->|REST + Bearer JWT| API[Express.js API Server]
    U -->|Geolocation API| U
    API --> MW[Auth + Zod Validation + Rate Limit + Error Handler]
    MW --> CTRL[Controllers: Auth, Trails, Bookings, Feed, Alerts]
    CTRL --> DB[(MongoDB 8.0\nUsers, Trails 2dsphere,\nBookings, FeedPosts, SafetyAlerts)]
    CTRL -->|Timeout + Cache + Fallback| WX[Open-Meteo Weather API]
```

### Project Structure
```text
├── README.md
├── CODE0_GUIDE.md             # 5 guided Code0 VS Code tasks for authentic verification
├── server/
│   ├── .env.example
│   ├── src/
│   │   ├── server.js          # Entry point (connect DB + listen)
│   │   ├── app.js             # Express wiring (exportable for tests)
│   │   ├── config/db.js
│   │   ├── models/            # User, Trail, Booking, FeedPost, SafetyAlert
│   │   ├── middleware/        # JWT auth, Zod validator, centralized error handler
│   │   ├── controllers/       # Business logic per domain
│   │   ├── routes/            # REST routes mounted under /api/*
│   │   ├── utils/             # Geo helpers, Open-Meteo client, Zod schemas
│   │   └── seed/seed.js       # Idempotent Sahyadri sample dataset
│   └── tests/api.test.js      # Automated end-to-end API tests
└── client/
    ├── vite.config.js         # Proxies /api -> http://localhost:5000
    └── src/
        ├── api/client.js      # Fetch wrapper + structured error handling
        ├── context/AuthContext.jsx
        ├── components/        # Navbar, TrailCard, AlertBanner, FeedPostCard, BookingModal, WeatherWidget
        └── pages/             # Home, Trails, TrailDetail, Feed, Alerts, Bookings, Auth
```

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** v18+ (developed on v22.14.0)
- **npm** v9+
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) **or** a MongoDB Atlas URI

### 1. Clone the Repository
```bash
git clone <YOUR_PUBLIC_GITHUB_REPO_URL>
cd "Frigga Assesment"
```

### 2. Configure & Install Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
# Update MONGO_URI and JWT_SECRET in server/.env if needed
```
*(On Windows PowerShell: `Copy-Item .env.example .env`)*

### 3. Install Frontend (`client/`)
```bash
cd ../client
npm install
```

### 4. Seed Sahyadri Sample Data
From the `server/` directory:
```bash
npm run seed
```
This creates 8 verified Sahyadri trails (with `2dsphere` index), 5 safety alerts, 6 live feed updates, 1 sample booking, and a reviewer demo account:
- **Email:** `trekker@sahyadrix.in`
- **Password:** `Trek@1234`

---

## Instructions to Run the Application

Open **two terminals**:

**Terminal 1 — Backend API (port `5000`)**
```bash
cd server
npm run dev
```

**Terminal 2 — React Frontend (port `5173`)**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser. Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

### Running Tests & Production Build
```bash
# Backend automated API & DB tests (uses a separate sahyadri_x_test database)
cd server
npm test

# Frontend production build check
cd client
npm run build
```

---

## Key REST API Endpoints
| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Register a new trekker account |
| `POST` | `/api/auth/login` | Public | Log in and receive JWT |
| `GET` | `/api/auth/me` | JWT | Fetch current user profile |
| `GET` | `/api/trails` | Public | List trails (`search`, `difficulty`, `season`, `sort`) |
| `GET` | `/api/trails/nearby` | Public | Geospatial `2dsphere` query (`lat`, `lng`, `maxKm`) |
| `GET` | `/api/trails/:slugOrId` | Optional | Trail details, pickup points, live weather, alerts & recent feed |
| `POST` | `/api/bookings` | JWT | Create booking with atomic seat check |
| `GET` | `/api/bookings/me` | JWT | List authenticated user's bookings |
| `PATCH` | `/api/bookings/:id/cancel` | JWT | Cancel booking & release seats |
| `GET` | `/api/feed` | Optional | Live trail condition feed (`trailId`, `condition`, `limit`) |
| `POST` | `/api/feed` | JWT | Publish a live condition update |
| `POST` | `/api/feed/:id/like` | JWT | Toggle helpful upvote |
| `DELETE` | `/api/feed/:id` | JWT | Delete your own feed post |
| `GET` | `/api/alerts` | Public | Active safety/weather alerts (`severity`, `category`) |
| `GET` | `/api/alerts/stats` | Public | Dashboard live snapshot metrics |

---

## Screenshots / Demonstration

### Home — Live Range Snapshot & Overview
![SAHYADRI X Home Page](./docs/screenshots/home.jpg)

### Trails & GPS Nearby Discovery
![Verified Sahyadri Trails and GPS Discovery](./docs/screenshots/trails-gps.jpg)

### Live Trail Condition Feed
![Live Trail Condition Feed](./docs/screenshots/live-feed.png)

### Weather & Forest Safety Alerts
![Weather and Forest Safety Alerts](./docs/screenshots/safety-alerts.png)

### Authentication & Demo Reviewer Login
![SAHYADRI X Login Page](./docs/screenshots/auth.png)

- **Live Demo / Walkthrough Video:** *(optional — add link)*

---

## AI Development Experience (Code0 VS Code Extension)
> **TODO before submission:** Complete 3–5 tasks in [CODE0_GUIDE.md](./CODE0_GUIDE.md) using the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) and replace the placeholders below with your **actual** experience, independent verification, and final outcomes.

**Overall Summary:** *(Briefly describe how Code0 helped you understand, review, enhance, or test this MERN codebase, and where you relied on independent verification.)*

### Specific Tasks Where Code0 Was Used
1. **Task 1 — Geospatial Query Walkthrough (`server/src/controllers/trailController.js`)**
   - **How Code0 helped:** *(fill in after running Task 1 in CODE0_GUIDE.md)*
   - **Independently verified:** *(fill in what you tested/checked)*
   - **Outcome:** *(fill in final result)*

2. **Task 2 — Atomic Booking & Concurrency Review (`server/src/controllers/bookingController.js`)**
   - **How Code0 helped:** *(fill in after running Task 2)*
   - **Independently verified:** *(fill in what you tested/checked)*
   - **Outcome:** *(fill in final result)*

3. **Task 3 — Frontend Filter UX Enhancement (`client/src/pages/TrailsPage.jsx`)**
   - **How Code0 helped:** *(fill in after running Task 3)*
   - **Independently verified:** *(fill in what you tested/checked)*
   - **Outcome:** *(fill in final result)*

4. **Task 4 — Weather Fallback & Resilience Review (`server/src/utils/weather.js`)**
   - **How Code0 helped:** *(fill in after running Task 4)*
   - **Independently verified:** *(fill in what you tested/checked)*
   - **Outcome:** *(fill in final result)*

5. **Task 5 — Automated Validation Test Case (`server/tests/api.test.js`)**
   - **How Code0 helped:** *(fill in after running Task 5)*
   - **Independently verified:** *(fill in what you tested/checked)*
   - **Outcome:** *(fill in final result)*

---

## Known Limitations
- **Payments are simulated:** Trek bookings calculate totals and reserve seats atomically in MongoDB, but no live payment gateway (Razorpay/Stripe) is connected.
- **Map visualization:** Nearby discovery uses GPS coordinates + MongoDB `2dsphere` distance sorting in card/list view rather than an embedded Leaflet/Mapbox map.
- **Admin management UI:** Trails and safety alerts are currently seeded via `server/src/seed/seed.js`; an admin CRUD dashboard is a planned next step.
- **Weather fallback:** When Open-Meteo is unreachable or disabled, weather falls back to elevation-based seasonal estimates clearly labeled `Estimated`.
- **Feed updates:** The live condition feed loads via REST on navigation/post (no WebSocket push yet).

---

## Author
**Krishna Gadhave** — Software Developer Intern Assessment (Frigga Cloud Labs)
