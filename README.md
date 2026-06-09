# HYROX Training Planner

A mobile-first fitness app for HYROX race preparation with personalized training plans, workout tracking, and AI-powered coaching.

**Architecture:** React Native (Expo) mobile app + Next.js API backend. Designed for future deployment on GCP.

## Project structure

```
hyrox-training-planner/
├── mobile/          # Expo React Native app (iOS + Android)
├── src/app/api/     # REST API backend
├── prisma/          # Database schema (SQLite locally)
└── src/lib/         # Business logic (plan generator, AI coach)
```

## Features

- Account registration & login (JWT auth for mobile)
- Onboarding — fitness level, race date, schedule, equipment
- Periodized training plans (base → build → peak → taper)
- Workout tracking with effort ratings
- Progress dashboard with weekly completion
- AI HYROX coach (rule-based locally, optional Gemini API)

## Documentation

| Guide | Contents |
|-------|----------|
| **[SETUP.md](./SETUP.md)** | Full new-machine setup (prerequisites, env files, firewall, troubleshooting) |
| **[GIT.md](./GIT.md)** | Git ignore rules, first push to GitHub, clone on a new machine |
| **[mobile/APP_GUIDE.md](./mobile/APP_GUIDE.md)** | Every app screen, metric formulas, AI Coach usage |

## Quick start

> **New machine?** Use **[SETUP.md](./SETUP.md)** for the complete checklist.

### Prerequisites

- Node.js 20+
- [Expo Go](https://expo.dev/go) **SDK 54** on your phone, or an emulator
- npm

### 1. Start the API backend

```bash
npm install
cp .env.example .env    # Windows: copy .env.example .env
npm run db:push
npm run dev:api
```

The API runs at `http://localhost:3000` and listens on all interfaces (`0.0.0.0`) so your phone can reach it.

### 2. Start the mobile app

```bash
cd mobile
cp .env.example .env    # Windows: copy .env.example .env
npm install
npx expo start -c
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

### 3. Configure API URL for your device

| Device | `EXPO_PUBLIC_API_URL` in `mobile/.env` |
|--------|----------------------------------------|
| iOS Simulator | `http://localhost:3000` |
| Android Emulator | `http://10.0.2.2:3000` |
| Physical phone | `http://YOUR_COMPUTER_IP:3000` |

Find your computer's IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux). Both phone and computer must be on the same Wi-Fi network. On Windows, allow Node.js through the firewall for port 3000 if the phone cannot connect.

## User flow

1. Open the app → Welcome screen
2. **Sign up** → onboarding (race date, fitness level, etc.)
3. **Dashboard** → today's workout, stats, upcoming sessions
4. **Workouts** → view exercises, mark complete
5. **Progress** → weekly completion bars
6. **AI Coach** → ask training questions

## Optional: Gemini AI coach

Add to the root `.env` (API server):

```
GEMINI_API_KEY=your-key-from-aistudio.google.com
GEMINI_MODEL=gemini-2.5-flash
```

Free tier eligible via [Google AI Studio](https://aistudio.google.com/). Without a key, the coach uses built-in rule-based responses.

## Local → GCP mapping

| Component | Local | GCP (future) |
|-----------|-------|--------------|
| Mobile app | Expo (React Native) | App Store / Play Store builds |
| API | Next.js API routes | Cloud Run |
| Auth | JWT tokens | Firebase Auth |
| Database | SQLite + Prisma | Firestore / Cloud SQL |
| AI Coach | Gemini API | Vertex AI |
| Notifications | In-app | Cloud Scheduler + FCM |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev:api` | Start API server (port 3000) |
| `npm run dev:mobile` | Start Expo dev server |
| `npm run db:push` | Sync database schema |
| `cd mobile && npx expo start` | Start mobile app |

## Building for production

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure and build
cd mobile
eas build --platform android
eas build --platform ios
```

Requires an [Expo account](https://expo.dev). EAS Build handles native compilation in the cloud.
