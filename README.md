# Lunex — A private world for two

A couples-only digital space for exactly two people. Piano melody authentication, real-time chat, voice/video calls, shared memories, letters, fridge, notes, calendar, and wishlist — all in one premium dark-themed app.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | Ionic React + Capacitor (iOS & Android) |
| Frontend | React 19, TypeScript, TailwindCSS, Framer Motion, Zustand |
| Backend | Node.js, Express, TypeScript, Prisma ORM |
| Database | PostgreSQL 16 |
| Realtime | Socket.IO |
| Calls | WebRTC (STUN) |
| Storage | Supabase Storage |
| Push | Firebase Cloud Messaging |
| Auth | JWT (15min) + Refresh tokens (30 days) |

## Project Structure

```
chatapp/
├── backend/          Express API + Socket.IO server
│   ├── prisma/       Database schema
│   ├── src/
│   │   ├── config/   Env, database, supabase
│   │   ├── jobs/     Letter delivery cron
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── socket/   Socket.IO handlers
│   │   └── utils/
│   └── Dockerfile
├── frontend/         Ionic React app
│   ├── public/
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       ├── store/
│       └── theme/
└── docker-compose.yml
```

## Setup

### 1. Prerequisites

- Node.js 20+
- PostgreSQL 16 (or Docker)
- Supabase account (for media storage)
- Firebase project (for push notifications)
- SMTP credentials (for email)

### 2. Backend

```bash
cd backend
cp .env.example .env
# Fill in all values in .env

npm install
npx prisma migrate dev --name init
npm run dev
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# Set REACT_APP_API_URL and REACT_APP_SOCKET_URL

npm install
npm start
```

### 4. Docker (full stack)

```bash
# From project root
docker-compose up -d
cd backend
npm run db:migrate
```

### 5. Mobile (Capacitor)

```bash
cd frontend
npm run build
npm run cap:sync

# iOS
npx cap open ios   # requires Xcode on macOS

# Android
npx cap open android   # requires Android Studio
```

## Key Features

### Piano Lock
The app opens to a real, playable piano. Users authenticate using a **Melody Password** — a sequence of 5–10 notes. The melody is never stored raw; it's hashed with HMAC-SHA256 for authentication.

To enter **Melody Setup Mode**, perform the hidden gesture: swipe **→ → ← ← ←** across the piano.

### Pair System
Each user gets a unique `LNXx-xxxx` pair code. Send a request using your partner's code. Once accepted, you're permanently paired. The relationship can only be ended from Settings.

### Rooms
- **Chat** — Real-time messaging with media, voice notes, reactions, replies, and WebRTC calls
- **Memories** — Auto-organized photo/video gallery with slideshow
- **Letters** — Long-form letters with scheduled delivery and wax seal animation
- **Voice Notes** — Playback with speed control and waveform visualization
- **Files** — Shared document storage
- **Fridge** — Drag-and-drop sticky notes with real-time sync
- **Shared Notes** — Collaborative real-time text editor
- **Calendar** — Shared events with reminders
- **Wishlist** — Priority wishlist with hidden purchases

## Environment Variables

See `backend/.env.example` and `frontend/.env.example` for all required configuration.

## Security

- Melody passwords: HMAC-SHA256 (timing-safe comparison), AES-256-GCM for encrypted storage
- JWT: Short-lived access tokens (15min) + rotating refresh tokens (30 days)
- All media: Private Supabase buckets
- Rate limiting on all auth endpoints
- Helmet.js security headers
