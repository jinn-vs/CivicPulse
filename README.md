# CivicPulse — Citizens Helping Citizens

A community platform where residents create local initiatives (clean-ups, tree
planting, drives), rally volunteers, discuss, post progress, and keep an
**organizer-reported** fundraising record.

> **Important, by design:**
> - CivicPulse is **not** a government portal and has no government affiliation.
> - CivicPulse is **not** a payment platform. It never collects, holds or moves money.
>   All fundraising figures are **organizer-reported** and are not verified by the platform.
> - There is no phone "verified" badge (no OTP). Any sample data is clearly sample data.

Built with the **MERN** stack: MongoDB (Atlas), Express, React (Vite), Node.

---

## Project structure

```
civic_pulse/
├─ server/                Express API
│  ├─ src/
│  │  ├─ config/          db.js  (reusable Atlas connection, serverless-safe)
│  │  ├─ models/          Mongoose schemas
│  │  ├─ controllers/     request logic per module
│  │  ├─ routes/          URL paths per module
│  │  ├─ middleware/      auth (JWT), role check, errors, uploads
│  │  ├─ utils/           validation + helpers
│  │  ├─ app.js           builds the Express app
│  │  └─ server.js        starts it locally
│  └─ api/index.js        Vercel entry point (exports the app)
├─ client/                React (Vite) app
│  └─ src/
│     ├─ api/             one file per backend module (axios)
│     ├─ context/         AuthContext (logged-in user)
│     ├─ components/      NavBar, Footer, Spinner, ProtectedRoute, cards, dialog
│     ├─ pages/           one file per screen
│     └─ styles/          tokens.css (design system) + base.css
└─ docs/
   ├─ FILE-MAP.md         every file: module, owner, purpose (viva reference)
   └─ api-contract.md     request/response shapes shared by frontend + backend
```

Every source file starts with a `FILE / MODULE / OWNER / PURPOSE` header, and
`docs/FILE-MAP.md` lists them all — so in VS Code you can always tell which
module a file belongs to and who owns it.

---

## Prerequisites

- Node.js 18+ and npm
- A free MongoDB Atlas cluster and its connection string

## Setup & run (local)

You need **two terminals**: one for the backend, one for the frontend.

### 1. Backend
```
cd server
npm install
```
Create `server/.env` (copy from `.env.example`) and fill in:
```
PORT=5000
NODE_ENV=development
MONGODB_URI=<your Atlas connection string with the civicpulse db name>
JWT_SECRET=<any long random string>
CLIENT_URL=http://localhost:5173
```
Then:
```
npm run dev
```
You should see `MongoDB connected` and `Server running on http://localhost:5000`.
Check `http://localhost:5000/api/health` → `"database":"connected"`.

### 2. Frontend
```
cd client
copy .env.example .env      (Windows)   # or: cp .env.example .env
npm install
npm run dev
```
Open the printed address (usually `http://localhost:5173`).

> In development the backend accepts any `localhost` origin, so the frontend
> works even if Vite picks a different port.

---

## Making the first admin

Registration always creates a normal user (role is never taken from the request —
this is intentional). To create an admin, open Atlas → database `civicpulse` →
collection `users`, edit your user document and set `"role": "admin"`. Log out and
back in; the **Admin** link appears in the nav.

---

## Deployment (Vercel)

The root `vercel.json` deploys the **whole app as one Vercel project**: the React
build is served as static files, and the Express API runs as a serverless function
at `/api/*`. Because both are on the same domain, there is no CORS to configure.

- **Database:** MongoDB Atlas. In Network Access, allow `0.0.0.0/0` (security then
  relies on the strong database password).
- **One import:** import this repo on Vercel with the **default root directory**
  (the repo root). The root `vercel.json` handles the rest — no framework preset to pick.
- **Environment variables** (set on that one project): `MONGODB_URI`, `JWT_SECRET`,
  `NODE_ENV=production`. You do NOT need `VITE_API_URL` (the client defaults to `/api`
  in production) or `CLIENT_URL` (same-origin is allowed automatically).
- `config/db.js` caches the Mongo connection so it is reused across serverless invocations.
- **Chat** uses **API polling** (not WebSockets), so it works on serverless hosting.
- Free tiers have usage limits; confirm current limits on the provider's docs.

> Alternative (two projects): you can instead import the repo twice, setting Root
> Directory to `client` and to `server` separately — `client/vercel.json` and
> `server/vercel.json` support that. Then set `VITE_API_URL` (frontend) and
> `CLIENT_URL` (backend). The single-project method above is simpler.

---

## Test checklist (end-to-end)

1. Register with a valid Pakistani phone (e.g. `03001234567`); invalid formats and
   duplicate email/phone are rejected by the backend.
2. Log in / log out.
3. Edit profile + phone privacy; a private phone is not shown to others.
4. Create an initiative → it appears in Explore.
5. Another user searches, filters and joins; a second join is blocked.
6. Members use the discussion (messages refresh by polling); organizer posts an announcement.
7. Organizer posts a progress update and marks the initiative completed.
8. Organizer sets a fundraising goal and adds a contribution + expense; totals show as
   **organizer-reported**.
9. A user reports suspicious content; an admin reviews it and hides an initiative / suspends a user.
10. Guests and non-admins cannot reach admin or private routes (backend enforced).

---

## Team responsibilities

- **Member 1 — Frontend & integration:** layout, landing, explore, initiative cards/details,
  create/edit, discussion/fundraising/progress pages, API layer, design system.
- **Member 2 — Auth & UX:** register/login, profile, privacy settings, notifications.
- **Member 3 — Backend & workflows:** Express setup, auth middleware, initiatives,
  memberships, messages, progress.
- **Member 4 — Database, fundraising, moderation, deployment:** models, organizer-reported
  fundraising, reports/admin, deployment support.

---

## Scope notes & limitations

- **Volunteer task assignment was removed** by team decision — volunteers coordinate in the
  initiative discussion instead. (Three unused backend files remain and can be deleted:
  `server/src/models/Task.js`, `server/src/controllers/taskController.js`,
  `server/src/routes/taskRoutes.js`.)
- Images are stored as **links**, not files in the database, to protect the free Atlas tier.
  A production version would upload to an image host (e.g. Cloudinary) with automatic
  compression; the schema already stores only a URL, so this is a drop-in later.
- This is a **student project**, not a certified security product. Rate limiting on
  login/report is a recommended future addition.

## Future enhancements

- Image uploads with automatic compression (Cloudinary).
- Rate limiting on sensitive routes.
- A map pin for initiative locations (Leaflet/OpenStreetMap).
- Email notifications (currently in-app only).
