# SkillSwap — Peer-to-Peer Skill Exchange Platform

**SkillSwap** is a full-stack web application where students can **teach and learn skills from each other for free** — no paid courses required. List what you can teach, list what you want to learn, get matched with compatible students, chat in real time, schedule sessions, and build your reputation through ratings and reviews.

**Suggested repo name:** `skillswap-p2p-exchange-platform`
**Suggested repo description:** *A full-stack peer-to-peer skill exchange platform (MERN + Socket.IO) where students trade skills instead of money — smart matching, real-time chat, session scheduling, and ratings.*

---

## Tech Stack

| Layer            | Technology                                      |
|-------------------|--------------------------------------------------|
| Frontend          | React 18, Vite, Tailwind CSS, React Router       |
| Backend           | Node.js, Express.js                              |
| Database          | MongoDB Atlas (Mongoose ODM)                     |
| Authentication    | JWT + bcrypt                                     |
| Real-time chat    | Socket.IO                                        |
| State management  | React Context API                                |

---

## Project Structure

```
skillswap/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── models/          # User, Skill, Match, Request, Message, Session, Review, Notification
│   ├── middleware/       # auth (JWT), error handler, multer upload
│   ├── controllers/      # business logic per feature
│   ├── routes/           # Express route definitions
│   ├── utils/             # token generator, matching algorithm
│   ├── socket/            # Socket.IO real-time chat handler
│   ├── seed/               # sample data seeder
│   ├── uploads/profiles/    # uploaded profile pictures
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/            # axios instance
│   │   ├── context/         # Auth, Theme, Socket providers
│   │   ├── components/      # Navbar, cards, loader, route guard
│   │   ├── pages/            # all 14 frontend pages
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example
├── .gitignore
└── README.md
```

---

## Features

- **Auth:** register, login/logout, JWT protected routes, forgot/reset password, profile picture upload
- **Profiles:** bio, college, skills offered/wanted, experience level, availability, ratings
- **Skill management:** add/edit/delete skills, 15 categories, search & filter
- **Smart matching:** ranked match percentage based on skill overlap (see `backend/utils/matchAlgorithm.js`)
- **Requests:** send/accept/reject/cancel/complete exchange requests
- **Real-time chat:** Socket.IO — 1:1 messaging, typing indicators, online/offline, read receipts
- **Sessions:** schedule, reschedule, mark complete/cancelled
- **Reviews:** 5-star ratings + comments after completed sessions, auto-updates user reputation
- **Dashboard:** stats, upcoming sessions, recent reviews
- **Admin panel:** analytics, user management (ban/delete), skill & review moderation
- **Notifications:** in-app notifications for matches, requests, chat, sessions, reviews
- **UI:** responsive Tailwind design, dark/light mode toggle, toast notifications

---

## Installation Guide

### Prerequisites
- Node.js 18+
- A MongoDB Atlas cluster (free tier works) — or a local MongoDB instance

### 1. Clone and install

```bash
git clone <your-repo-url> skillswap
cd skillswap

# Backend
cd backend
npm install
cp .env.example .env
# edit .env and set MONGO_URI, JWT_SECRET, CLIENT_URL

# Frontend
cd ../frontend
npm install
cp .env.example .env
```

### 2. Seed sample data (optional but recommended)

```bash
cd backend
npm run seed
```

This creates:
- Admin: `admin@skillswap.com` / `admin123`
- Sample students: `aditi@example.com`, `debasish@example.com`, `riya@example.com`, `karan@example.com` — all with password `password123`

### 3. Run in development

Open two terminals:

```bash
# Terminal 1 — backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — frontend (http://localhost:5173)
cd frontend
npm run dev
```

The Vite dev server proxies `/api`, `/uploads`, and `/socket.io` requests to the backend, so no CORS configuration is needed locally.

---

## API Documentation (summary)

Base URL: `/api`

| Resource         | Endpoints |
|-------------------|-----------|
| **Auth**           | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`, `POST /auth/forgot-password`, `POST /auth/reset-password/:token` |
| **Users**          | `GET /users/dashboard`, `GET /users/search`, `GET /users/:id`, `PUT /users/profile`, `PUT /users/profile/picture`, `POST/PUT/DELETE /users/skills/:type(offered\|wanted)` |
| **Matches**        | `GET /matches` |
| **Requests**       | `POST /requests`, `GET /requests`, `PUT /requests/:id/:action(accept\|reject\|cancel\|complete)` |
| **Chat**           | `GET /chat`, `GET /chat/:userId`, `POST /chat/:userId` (Socket.IO events: `chat:join`, `chat:send`, `chat:typing`, `chat:read`) |
| **Sessions**       | `POST /sessions`, `GET /sessions`, `PUT /sessions/:id` |
| **Reviews**        | `POST /reviews`, `GET /reviews/:userId` |
| **Notifications**  | `GET /notifications`, `PUT /notifications/:id/read`, `PUT /notifications/read-all` |
| **Admin**          | `GET /admin/analytics`, `GET /admin/users`, `PUT /admin/users/:id/ban`, `DELETE /admin/users/:id`, `GET /admin/skills`, `DELETE /admin/skills/:id`, `DELETE /admin/reviews/:id` |

All private routes require an `Authorization: Bearer <token>` header.

---

## Deployment Instructions

### Backend (e.g. Render, Railway, Fly.io)
1. Push the `backend/` folder as its own service (or deploy the monorepo and set the root directory to `backend`).
2. Set environment variables from `.env.example` (`MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, etc.).
3. Start command: `npm start`.
4. Make sure the platform allows WebSocket connections (required for Socket.IO).

### Frontend (e.g. Vercel, Netlify)
1. Deploy the `frontend/` folder.
2. Build command: `npm run build`, output directory: `dist`.
3. Set `VITE_API_BASE_URL` to your deployed backend URL if frontend and backend are on different domains, and update `frontend/src/api/axios.js` / socket connection URL accordingly (currently they assume a same-origin proxy for local dev).
4. Update the backend's `CLIENT_URL` env var to match your deployed frontend origin (for CORS).

### MongoDB Atlas
1. Create a free cluster at https://www.mongodb.com/atlas.
2. Add your deployment's IP (or `0.0.0.0/0` for simplicity) to the Network Access list.
3. Create a database user and copy the connection string into `MONGO_URI`.

---

## Notes

- Profile pictures are stored on local disk under `backend/uploads/profiles`. For production, consider swapping this for S3/Cloudinary.
- `forgotPassword` currently returns the reset token directly in the API response instead of emailing it, since no email provider is configured — wire up an email service (e.g. Nodemailer + SendGrid) for production use.
- The matching algorithm in `backend/utils/matchAlgorithm.js` is a straightforward overlap-based scorer; it's a good starting point to extend with weighting by category, level, or availability.
