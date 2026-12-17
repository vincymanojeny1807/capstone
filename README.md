# Dosewise: Medicine Reminder App (MERN)

A full-stack medicine reminder. Users register, log in, add their medicines with a date and time, and see a dashboard that labels each dose **Due now**, **Upcoming** or **Missed**, with one click to mark it as **Taken**. Every user sees only their own medicines.

> Learning project only. Not a medical product and not for real treatment decisions. Use sample data only.

## Features

**Required**
- Register, log in, log out (JWT + bcrypt), protected routes
- Add, view, edit and delete medicines, and mark them Taken (or back to Pending)
- Dashboard with today's medicines in time order and reminder labels: Due now, Upcoming, Missed
- Each user can only access their own medicines (enforced on the server)

**Extras**
- Next-dose hero card with live countdown, progress ring and a pulsing Due now state
- Day picker: browse yesterday, tomorrow or any day
- Filters (All / Due now / Upcoming / Missed / Taken) and search
- Doses grouped into Morning, Afternoon, Evening and Night
- "Repeat daily for N days" when adding a medicine (creates one reminder per day)
- Duplicate a medicine, live preview while filling the form, quick-pick chips for dosage and notes
- Last 7 days adherence chart and a streak counter
- Browser tab title shows how many doses are due, e.g. `(2) Due now`
- Dark and light themes, toast messages, delete confirmation, loading skeletons, empty states
- Password strength meter, show/hide password, profile page (change name and password)
- Responsive layout; on phones the navigation becomes a bottom tab bar

## Tech stack
- **Frontend:** React 18, React Router 6, Vite, plain CSS, Fetch API (async/await), `useState`, `useEffect`, context
- **Backend:** Node.js, Express, Mongoose, JSON Web Tokens, bcrypt, dotenv, cors
- **Database:** MongoDB (local or MongoDB Atlas)
- No email, SMS or push services and no extra UI/state libraries. Reminders are shown inside the app only.

## Project structure
```
medicine-reminder/
├── server/
│   ├── config/db.js              MongoDB connection
│   ├── models/                   User.js, Medicine.js (Mongoose schemas + validation)
│   ├── middleware/               auth.js (JWT), error.js, asyncHandler.js
│   ├── controllers/              authController.js, medicineController.js
│   ├── routes/                   auth.js, medicines.js
│   ├── seed.js                   creates a demo user + sample medicines
│   ├── server.js
│   └── .env.example
└── client/
    ├── src/
    │   ├── api/api.js            all fetch calls
    │   ├── context/              Auth, Theme, Toast
    │   ├── components/           Navbar, MedicineCard, Hero, StatsRing, ...
    │   ├── pages/                Login, Register, Dashboard, AllMedicines, MedicineFormPage, Profile
    │   ├── utils/time.js         date helpers + reminder logic
    │   └── index.css
    └── .env.example
```

## Setup (VS Code)

You need **Node.js 18 or newer** and a MongoDB database (either MongoDB Atlas, or MongoDB installed locally).

1. Open the `medicine-reminder` folder in VS Code and open two terminals (Terminal → New Terminal, then the split icon).

2. **Backend** (terminal 1):
   ```bash
   cd server
   npm install
   ```
   Copy `.env.example` to `.env` and fill in the values:
   - Atlas: create a free cluster, add a database user, allow your IP (Network Access), then copy the connection string into `MONGO_URI`.
   - Local MongoDB: `MONGO_URI=mongodb://127.0.0.1:27017/medicine-reminder`
   - `JWT_SECRET`: any long random string.

   Then (optional but recommended) load the demo data and start the API:
   ```bash
   npm run seed
   npm run dev
   ```
   You should see `MongoDB connected` and `API running on http://localhost:5000`.

3. **Frontend** (terminal 2):
   ```bash
   cd client
   npm install
   ```
   Copy `.env.example` to `.env` (it already points to `http://localhost:5000/api`), then:
   ```bash
   npm run dev
   ```
   Open http://localhost:5173.

### Test login
After `npm run seed`: **demo@example.com** / **Demo@123** (also available via the "Fill in the demo login" button). The seed creates sample medicines around the current time so you can see Due now, Upcoming, Missed and Taken immediately. Or just register a new account.

## Environment variables (names only)

| File | Variable | Purpose |
|---|---|---|
| `server/.env` | `PORT` | API port (default 5000) |
| | `MONGO_URI` | MongoDB connection string |
| | `JWT_SECRET` | Secret used to sign tokens |
| | `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| | `CLIENT_URL` | Allowed frontend origin(s) for CORS, comma separated |
| `client/.env` | `VITE_API_URL` | Base URL of the API, including `/api` |

Never commit `.env` files or `node_modules`.

## Data models
- **User:** `name`, `email` (unique), `password` (bcrypt hash, never returned)
- **Medicine:** `user` (ref), `medicineName`, `dosage`, `date`, `time` (`HH:MM`), `notes` (optional), `status` (`Pending` | `Taken`, default `Pending`), `takenAt`

## API endpoints

`POST /api/auth/register` and `POST /api/auth/login` are public. Everything else needs the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account `{ name, email, password }` |
| POST | `/api/auth/login` | Log in `{ email, password }`, returns `{ token, user }` |
| GET | `/api/auth/me` | Current user |
| PUT | `/api/auth/me` | Update name / change password |
| GET | `/api/medicines` | List yours. Optional `?date=YYYY-MM-DD&status=&search=&from=&to=` |
| POST | `/api/medicines` | Add `{ medicineName, dosage, date, time, notes, repeatDays? }` |
| GET | `/api/medicines/:id` | Get one |
| PUT | `/api/medicines/:id` | Edit |
| PATCH | `/api/medicines/:id/status` | `{ status: "Taken" | "Pending" }` |
| DELETE | `/api/medicines/:id` | Delete |
| GET | `/api/medicines/stats?days=30&to=YYYY-MM-DD` | Per-day totals for the adherence chart |

Test each one in Postman: log in first, copy the token, then add it as a Bearer token on the other requests.

## How the reminder logic works
Implemented in `client/src/utils/time.js` (`getReminderStatus`). The dashboard re-checks every 30 seconds with `useEffect` + `setInterval`.

| Condition | Label |
|---|---|
| Status is Taken | Taken |
| Date is in the future, or time is later today | Upcoming |
| Time has arrived and it is within 30 minutes of it | Due now |
| More than 30 minutes past (or an earlier day) and not taken | Missed |

The 30-minute window is the `GRACE_MINUTES` constant.

## Deployment
- **Database:** MongoDB Atlas (free tier).
- **API:** Render, Railway or similar. Root directory `server`, build `npm install`, start `npm start`. Add the server env vars, with `CLIENT_URL` set to your frontend URL.
- **Frontend:** Vercel or Netlify. Root directory `client`, build `npm run build`, output `dist`. Set `VITE_API_URL` to `https://<your-api-host>/api`. The included `vercel.json` and `public/_redirects` make page refreshes work with React Router.

## Screenshots to include (4 to 6)
Login · Dashboard with reminder labels · Add medicine · Edit medicine · (optional) All medicines, mobile view

## AI usage (fill this in with your own work)
The assignment asks for at least three AI-assisted tasks, with the prompt used and what you changed or checked. Write yours here from your real session, for example:

| # | Task | Prompt you used | What you changed or corrected |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |

Good things to note: how you tested the AI's code (Postman, trying wrong passwords, logging in as a second user to confirm you can't see the first user's medicines), and anything the AI got wrong that you fixed.
