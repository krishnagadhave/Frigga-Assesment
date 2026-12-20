# Code0 VS Code Extension Guide — SAHYADRI X

Frigga Cloud requires you to **genuinely use** the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) and document **3–5 real activities** (how Code0 helped, what you independently verified, and the final outcome).

> **Why this file exists:** Never fabricate AI usage logs. Open this project in VS Code, run the 5 prompts below using Code0, verify every suggestion/change yourself, and copy your real observations into Section 8 & 9 of `README.md`.

---

## Setup
1. Open VS Code (`D:\Microsoft VS Code`) and open folder `d:\Projects\Frigga Assesment`.
2. Install **Code0** from the VS Code Marketplace (`frigga.code0`) and sign in if prompted.
3. Run the 5 activities below (or pick at least 3–5 that you genuinely want to explore/improve).

---

## Task 1 — Architecture & Geospatial Query Walkthrough
- **Files to open:** `server/src/models/Trail.js`, `server/src/controllers/trailController.js`
- **Prompt to give Code0:**
  > Explain how `getNearbyTrails` uses MongoDB's `2dsphere` index and `$geoNear` pipeline to find Sahyadri trails near a user's GPS coordinates. Point out any edge cases (invalid coordinates, missing index, or empty results) and suggest one improvement.
- **What to independently verify:**
  - Confirm `location.coordinates` stores `[longitude, latitude]` (not `[lat, lng]`).
  - Test `GET /api/trails/nearby?lat=18.5204&lng=73.8567&maxKm=100` and confirm distances increase monotonically.
- **Record for README:** What Code0 explained/suggested, what you checked manually, and whether you changed any code.

## Task 2 — Review Atomic Booking & Race-Condition Safety
- **Files to open:** `server/src/controllers/bookingController.js`, `server/src/utils/validators.js`
- **Prompt to give Code0:**
  > Review `createBooking` and `cancelBooking` in `bookingController.js`. Does the `$expr` update prevent overbooking under concurrent requests? Are there any bugs if `cancelBooking` is called twice concurrently? Suggest a minimal fix if needed.
- **What to independently verify:**
  - Run `npm test` inside `server/` and inspect the overbooking (`409`) and double-cancel (`400`) tests.
  - Check whether `Booking.findOneAndUpdate({ _id: id, user: req.user._id, status: 'confirmed' }, { $set: { status: 'cancelled' } })` is safer than `findOne` + `save` for concurrent cancels.
- **Record for README:** The race condition check, any fix you applied, and test output.

## Task 3 — Frontend UX Enhancement (Quick Filter / Character Meter)
- **Files to open:** `client/src/pages/TrailsPage.jsx` or `client/src/components/FeedPostCard.jsx`
- **Prompt to give Code0:**
  > In `TrailsPage.jsx`, add a small "Open Only" toggle chip so trekkers can instantly hide `restricted` or `caution` trails. Keep the existing styles in `index.css` and preserve GPS sorting when active.
- **What to independently verify:**
  - Toggle the filter in both normal mode and **Near Me (GPS)** mode.
  - Verify Andharban (`restricted`) disappears when enabled and reappears when disabled.
  - Run `npm run build` in `client/` to ensure zero build errors.
- **Record for README:** What Code0 generated, what UI states you clicked through, and final outcome.

## Task 4 — Debugging & Offline Weather Fallback Review
- **Files to open:** `server/src/utils/weather.js`, `client/src/components/WeatherWidget.jsx`
- **Prompt to give Code0:**
  > Trace what happens when the Open-Meteo weather API is slow or unreachable in `getTrailWeather`. Check if the cache TTL, abort timeout, and UI indicator (`Live` vs `Estimated`) handle errors cleanly, and suggest improvements if needed.
- **What to independently verify:**
  - Set `ENABLE_LIVE_WEATHER=false` in `server/.env`, restart the API, open `/trails/rajgad-fort`, and confirm the widget displays `Estimated` without crashing.
  - Switch back to `ENABLE_LIVE_WEATHER=true` (when online) and verify `Live (Open-Meteo)` loads.
- **Record for README:** How Code0 helped trace the fallback path and what you verified in the browser/API.

## Task 5 — Add an Additional Automated API Test Case
- **Files to open:** `server/tests/api.test.js`, `server/src/routes/feedRoutes.js`
- **Prompt to give Code0:**
  > Write one new `node:test` case in `server/tests/api.test.js` that verifies `POST /api/feed` rejects a message shorter than 6 characters (`400`) and rejects an invalid `trailId` format (`400`).
- **What to independently verify:**
  - Run `npm test` inside `server/` and confirm all tests pass.
  - Confirm the error response body contains `{ error, details }`.
- **Record for README:** The test Code0 generated, any edits you made, and the final pass count.

---

## Copy-Paste Template for `README.md`
Once you complete the tasks in VS Code, replace the placeholder rows in `README.md` using this format:
- **Task:** ...
- **How Code0 helped:** ...
- **What I independently verified:** ...
- **Final outcome:** ...
