<div align="center">

<picture>
  <img src="public/images/logo_gcare.jpg" alt="GCare logo" width="140" />
</picture>

# GCare

**Your Safety, Our Community**

*A Community-Based Safety and Incident Reporting Platform for Golden Country Homes, Batangas City*

GCare brings emergency alerts, incident reporting, an interactive safety map, community news, volunteer events, and an AI chat assistant into one web app, so residents stay informed and prepared, and admins can see what is happening and whether it is resolved.

🎓 Final project for **IT 314: Web Systems and Technology**, Group 2, CS-3101, 1st Semester AY 2026–2027
College of Informatics and Computing Sciences, Batangas State University – The National Engineering University (Alangilan Campus)

</div>

> ⚠️ **GCare is not an emergency response service.** In an emergency, call your local hotline right away (in the Philippines, dial **911**).

## ❓ Problem

When a flood, fire, power outage, or road hazard happens in a small community, information is scattered and slow. Warnings spread through group chats and word of mouth, residents do not know who to call or where to report a hazard, and barangay officials and volunteers have no single place to see what is happening and whether it has been resolved. Fake or duplicate reports and a lack of accountability make this worse.

## 🎯 Objectives

- Give residents one place to see real-time safety alerts (critical, warning, advisory) and community news.
- Let residents report incidents and hazards with a photo and a map pin, limited to the Golden Country Homes service area.
- Let admins review reports, move them through each status, and resolve them with photo proof of the work done.
- Build trust through ID verification and a verified badge.
- Provide quick access to official Batangas City hotlines, pre-written emergency guides, and a chat assistant that answers common questions.
- Let residents sign up for volunteer events and contact the admins through a contact form.

## 🧑‍🤝‍🧑 Target Users

| User | What they do in GCare |
| --- | --- |
| **Residents** | Read alerts and news, report incidents, track their reports, ask the assistant, verify their ID, sign up for volunteer events |
| **Volunteers** | Residents who sign up for volunteer events. An admin approves or rejects each sign-up |
| **Admins** (barangay officials / community officers) | Review and resolve reports, post alerts, news and events, approve volunteer sign-ups and ID verifications, read contact messages |
| **Visitors** | Browse the landing page, news, volunteer events, about, and contact pages without an account |

## 🚀 Getting Started

### Prerequisites

- **Node.js 22 or newer** (the Supabase client used by both the app and the server requires it)
- A Supabase project
- A Groq API key (only for the chat assistant)

### Installation

```bash
# 1. Install frontend and backend dependencies
npm install
cd server && npm install && cd ..

# 2. Create server/.env (see "Backend Setup" below)

# 3. Start the backend (terminal 1)
cd server
npm run dev

# 4. Start the frontend (terminal 2, from the project root)
npm run dev
```

The frontend runs at `http://localhost:5173` and the API at `http://localhost:3001`.

Other commands: `npm run build` builds the frontend into `dist/`, and `npm run preview` serves the build locally.

### Accounts

- **Resident:** use **Sign up** in the header. You choose a password of at least 8 characters and confirm your email through the link Supabase sends you. Password recovery is available from the login window.
- **Admin:** admin access is not chosen at sign-up. The server asks the database's `is_admin()` function whether the signed-in user is an admin, and the chat assistant reads the `role` column of the `profiles` table. An administrator must mark your account as admin in your Supabase project. Admin pages live under `/admin`.
- **Volunteer:** sign in, open **Volunteer**, and sign up for an event. An admin approves or rejects each sign-up.

## ✨ Features

### Residents

- 🔔 Live alerts (critical, warning, advisory) and area status on the landing page
- 📰 Community news
- 📝 Incident reports with category, description, photo, and a map pin checked against the service-area boundary
- 🗺️ Interactive safety map and community feed
- 📌 Track and delete your own reports (Pending → Under Review → Resolved; shown to residents as *Work in Progress* while under review)
- ✅ ID verification with a verified badge
- 🙋 Volunteer event sign-ups
- 💬 GCare Assistant, which replies in the language you write in
- 🆘 Pre-written emergency and preparedness guides in English and Filipino, shown by the assistant as fixed text
- 📞 Official Batangas City hotlines
- ✉️ Contact form, notification preferences, and profile with avatar
- 📶 Offline app shell through a service worker (production build)

### Admins

- Report dashboard: move a report from Pending to Under Review, upload a work-in-progress photo, then upload a final photo to resolve it
- Manage alerts, news (with images), and volunteer events
- Review volunteer sign-ups and ID verifications
- Read and update contact messages

**Report categories:** Flood, Fire, Typhoon / Strong Wind, Landslide, Earthquake (grouped as *Disaster*); Road Hazard / Closure, Power Outage / Live Wire, Water Interruption / Leak, Medical Emergency, Crime / Safety, Other Hazard (grouped as *Risk*).

## 🔄 How It Works

1. **Sign in.** Supabase Auth handles accounts. The feed, reports, and profile need a signed-in user, and every `/admin` page needs an admin.
2. **Stay informed.** The landing page shows the active alert. Admins publish alerts and news from the dashboard.
3. **Report.** A resident picks a category, writes a description, adds a photo, and drops a pin inside Golden Country Homes.
4. **Review.** An admin moves the report from **Pending** to **Under Review**.
5. **Work in progress.** While the report is under review, the admin uploads a photo of the work in progress.
6. **Resolve.** The admin uploads a final photo of the finished work, and the report is marked **Resolved**. A resolved report cannot be resolved without the work-in-progress photo first.
7. **Volunteer events.** Residents sign up for events, and an admin approves or rejects each sign-up.
8. **Get verified.** A resident uploads an ID (and an optional selfie). An admin approves or rejects it, and approved users get a verified badge.
9. **Ask the assistant.** In the browser, the chat first checks for an emergency message (no network needed), then pre-written guides, then the built-in hotline list, so numbers are never guessed by the AI. Anything else goes to the server, which answers from live alerts, reports, and events.

The React app calls the Express server at `/api/...`. The server verifies the user's Supabase session token, checks admin access, validates input, and reads and writes the database and storage buckets.

## 🛠 Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, React Router 6, Vite 5 |
| Styling | Plain CSS, one stylesheet per page or component |
| Maps | Leaflet |
| Backend | Node.js, Express 4, CORS, dotenv |
| Database, Auth, Storage | Supabase (PostgreSQL with Row Level Security, Auth, Storage) |
| AI chat | Groq API, called from the Express server (`server/chat.js`) |
| Offline | Service worker (`public/sw.js`) caching the app shell |
| Hosting | SPA fallback in `public/_redirects` |

## 🗄 Backend Setup

### 1. Supabase

1. Create a Supabase project.
2. Apply the SQL in `supabase/migrations/` (Supabase CLI or SQL editor). The included migration creates the `contact_messages` table with Row Level Security.
3. Create the other tables the server reads and writes: `profiles` (with a `role` column), `reports`, `report_deletions`, `alerts`, `news`, `events`, `signups`, `id_verifications`, and `verified_users`. Their SQL is not in this repository yet.
4. Create these Storage buckets: `avatars`, `news-images`, `report-images` (the server stores public links to these three) and `id-verifications` (**keep private**).
5. Make sure an `is_admin()` function exists. The server calls it with the user's token to decide who is an admin.
6. Put your project URL and publishable key in `src/lib/supabase.js`.

### 2. `server/.env`

Create the file (it is git-ignored, never commit it):

```env
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
CLIENT_ORIGINS=http://localhost:5173
SUPABASE_URL=<your Supabase project URL>
SUPABASE_ANON_KEY=<your Supabase anon/publishable key>
SUPABASE_SERVICE_KEY=<your Supabase service role key>
GROQ_API_KEY=<your Groq API key>
GROQ_MODEL=openai/gpt-oss-120b
GROQ_ENDPOINT=<Groq chat completions endpoint URL>
```

`CLIENT_ORIGINS` (comma-separated) is the list the API uses for CORS, so set it to every frontend URL you serve from.

### 3. API address

The frontend reads the API address from `BASE` in `src/lib/http.js` (currently `http://localhost:3001`). Change it to your API's real URL when you deploy, and add your frontend URL to `CLIENT_ORIGINS`.

### API overview

All routes start with `/api`. Signed-in routes expect `Authorization: Bearer <token>`.

| Area | Endpoints | Access |
| --- | --- | --- |
| Health | `GET /health` | Public |
| Content | `GET /alerts`, `/news`, `/events` | Public |
| Contact | `POST /contact` | Public (signed-in user is attached if present) |
| Account | `GET`, `PATCH`, `DELETE /me`, `POST /me/avatar`, `POST /me/password-changed` | Signed in |
| Verification | `GET /verification/me`, `POST /verification`, `GET /verified` | Signed in |
| Reports | `GET`, `POST /reports`, `DELETE /reports/:id` | Signed in |
| Sign-ups | `GET`, `POST /signups`, `DELETE /signups/:id` | Signed in |
| Chat | `POST /chat` | Signed in |
| Admin: reports | `PATCH /admin/reports/:id/status`, `POST /admin/reports/:id/wip-proof`, `POST /admin/reports/:id/resolve`, `DELETE /admin/reports/:id` | Admin |
| Admin: content | `POST`, `PATCH`, `DELETE` on `/admin/alerts`, `/admin/news` (plus `/admin/news/image`), `/admin/events` | Admin |
| Admin: people | `PATCH /admin/signups/:id`, `GET /admin/verifications`, `GET /admin/verifications/image`, `POST /admin/verifications/:userId/review` | Admin |
| Admin: contact | `GET /admin/contact`, `PATCH /admin/contact/:id` | Admin |

## 📁 Project Structure

```
gcare/
├── index.html                  # App entry HTML
├── vite.config.js              # Vite config (React plugin)
├── package.json
├── public/
│   ├── _redirects              # SPA fallback for hosting
│   ├── sw.js                   # Service worker (offline app shell)
│   └── images/                 # Logo, icons, landing page images
├── src/
│   ├── main.jsx                # React entry point (registers the service worker in production)
│   ├── App.jsx                 # Routes
│   ├── content.jsx             # Editable text (About, Contact, Terms, Privacy)
│   ├── components/             # Header, Footer, ChatWidget, IncidentMap,
│   │                           # ReportMap, AuthModal, IdVerification, etc.
│   ├── pages/                  # Landing, Feed, Report, Reports, Volunteer,
│   │                           # News, Profile, About, Contact, Legal, Admin*
│   ├── lib/                    # API helpers, auth, reports, alerts, news, volunteer,
│   │                           # hotlines, emergency, guides, service area, Supabase client
│   └── styles/                 # CSS files per page or component
├── server/
│   ├── index.js                # Express API (auth, reports, volunteer sign-ups,
│   │                           # verification, news, alerts, events, contact, admin)
│   ├── chat.js                 # Chat assistant (Groq + live Supabase data)
│   └── package.json
└── supabase/
    └── migrations/             # SQL migrations (contact_messages table + RLS)
```

## 🔐 Privacy and Security

- **Authentication:** Supabase Auth. The server checks the session token on every protected route, and admin routes also check `is_admin()`.
- **Private ID images:** ID and selfie photos go to a private bucket. Admins view them only through signed links that expire after 5 minutes.
- **Secrets stay on the server:** the service-role key and Groq key live in `server/.env`, which is git-ignored. Only the publishable Supabase key is in the frontend.
- **CORS:** the API only accepts requests from the origins listed in `CLIENT_ORIGINS`.
- **Input checks:** the server trims and limits text, and rejects images larger than 5 MB.
- **Report visibility:** volunteer proof details and assignment fields are removed from report data before it is sent to non-admin users.
- **Assistant guardrails:** hotline numbers and emergency guides come from fixed lists in the app, and admin-only summaries are never shown to non-admin users.
- **Legal pages:** see Terms (`/terms`) and Privacy (`/privacy`) in the app.

## ⚠️ Known Limitations

- **Limited to Golden Country Homes.** The map picker only accepts pins inside the boundary, but this check runs in the browser only. The server checks that coordinates are numbers, not that they fall inside the area.
- **Not an emergency service.** It does not contact responders automatically.
- **Volunteer report handling is not connected yet.** `src/components/Assignments.jsx` (claim a report, upload proof within 24 hours) is not used by any page, its helper functions (`claimReport`, `submitProof`) do not exist, and the server has no endpoints to claim, submit, or review volunteer proof. Today, volunteering means event sign-ups, and admins add the work-in-progress and final photos themselves.
- **The API address is hard-coded** for local development in `src/lib/http.js` and must be changed before deployment.
- **The server's fallback CORS origin is malformed.** If `CLIENT_ORIGINS` is missing, the default in `server/index.js` is a Markdown link instead of a plain URL, so always set `CLIENT_ORIGINS`. `CLIENT_ORIGIN` is read but not used for CORS.
- **Alerts are shown in the app only.** There is no SMS, email, or push delivery, and notification preferences are saved in the browser (`localStorage`), not in the database.
- **The assistant needs a working Groq key and internet access,** and its answers are only as current as the data in the database. Emergency detection, guides, and hotlines work without it.
- **Offline mode only caches the app shell.** Reporting and live data need a connection, and the service worker is only registered in production builds.
- **The service worker and `index.html` reference `/manifest.json`,** which is not included yet, so the app is not fully installable.
- **Only the `contact_messages` migration is included.** The rest of the database schema must be set up in Supabase.
- **No automated tests yet.**

## 🔮 Future Enhancements

- Connect the volunteer flow: let approved volunteers claim reports, submit proof photos, and let admins review them
- Enforce the service-area boundary on the server
- Push, SMS, or email notifications for critical alerts
- Installable PWA with a web app manifest
- Support for other barangays and communities
- Report analytics and heat maps for admins
- Automated tests and full database migrations in the repository
- Duplicate-report detection

## 👥 Team

**Group 2**

- Banaag, Ace Angela P.
- Banaag, Irish M.
- Bituin, Jan Lawrence L.

Course Facilitator: Darlene Opeña