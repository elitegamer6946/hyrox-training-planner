# New machine setup — HYROX Training Planner

Step-by-step guide to run the project on a fresh computer (Windows, macOS, or Linux).

---

## What you're setting up

| Piece | Role | Port |
|-------|------|------|
| **API** (Next.js) | Auth, plans, workouts, coach, database | `3000` |
| **Mobile** (Expo) | React Native app on phone or emulator | `8081` (Metro) |
| **SQLite** | Local database (`prisma/dev.db`) | — |

You need **two terminals** running at the same time: one for the API, one for the mobile app.

---

## 1. Prerequisites

Install these before cloning the project:

| Tool | Version | Check | Install |
|------|---------|-------|---------|
| **Node.js** | 20+ (22/24 OK) | `node -v` | [nodejs.org](https://nodejs.org/) |
| **npm** | Comes with Node | `npm -v` | — |
| **Git** | Any recent | `git --version` | [git-scm.com](https://git-scm.com/) |
| **Expo Go** (physical phone) | **SDK 54** | App store | [expo.dev/go](https://expo.dev/go) |

Optional:
- **Android Studio** — Android emulator
- **Xcode** (Mac only) — iOS Simulator

---

## 2. Get the code

```bash
git clone <your-repo-url> hyrox-training-planner
cd hyrox-training-planner
```

Or copy the project folder to the new machine (USB, cloud sync, etc.).

---

## 3. Backend (API) setup

Run from the **project root** (`hyrox-training-planner/`).

### 3.1 Install dependencies

```bash
npm install
```

This also runs `prisma generate` via `postinstall`.

### 3.2 Create environment file

```bash
# Windows PowerShell
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Edit `.env` in the project root:

```env
DATABASE_URL="file:./dev.db"

NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="paste-a-long-random-string-here"

# Optional — smarter AI Coach (see section 7)
GEMINI_API_KEY=""
GEMINI_MODEL="gemini-2.5-flash"
```

Generate a secret (pick one):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3.3 Create the database

```bash
npm run db:push
```

Creates `prisma/dev.db` (SQLite). This file is gitignored — each machine gets its own empty database unless you copy an existing `dev.db`.

### 3.4 Start the API

```bash
npm run dev:api
```

You should see Next.js ready on port **3000**, listening on **0.0.0.0** (all network interfaces).

Verify in a browser: [http://localhost:3000](http://localhost:3000)

Leave this terminal running.

---

## 4. Mobile app setup

Open a **second terminal**.

```bash
cd mobile
npm install
```

### 4.1 Create mobile environment file

```bash
# Windows PowerShell
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Edit `mobile/.env` — **this depends on how you run the app:**

| How you test | `EXPO_PUBLIC_API_URL` |
|--------------|------------------------|
| **Physical phone** (same Wi‑Fi as PC) | `http://YOUR_COMPUTER_IP:3000` |
| iOS Simulator (Mac) | `http://localhost:3000` |
| Android Emulator | `http://10.0.2.2:3000` |
| Windows + phone (most common) | `http://192.168.x.x:3000` |

**Find your computer's IP:**

```powershell
# Windows
ipconfig
# Look for IPv4 under your Wi-Fi adapter, e.g. 192.168.1.189
```

```bash
# macOS
ipconfig getifaddr en0

# Linux
hostname -I
```

Example `mobile/.env`:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.189:3000
```

### 4.2 Start Expo

```bash
npx expo start -c
```

`-c` clears the cache (recommended on first run or after dependency changes).

- **Physical device:** Scan QR code with **Expo Go** (Android) or Camera → Expo Go (iOS).
- **Emulator:** Press `a` (Android) or `i` (iOS) in the terminal.

Leave this terminal running.

---

## 5. Windows firewall (physical phone only)

If the phone cannot connect to the API:

1. Windows Security → Firewall → **Allow an app through firewall**
2. Allow **Node.js** on **Private** networks  
   — or add an inbound rule for **TCP port 3000**

Phone and PC must be on the **same Wi‑Fi** (not guest network).

---

## 6. First use on a new machine

Because `dev.db` is local and not in git:

1. Open app → **Create account** (new user on this machine)
2. Complete **onboarding** (race date, level, equipment)
3. App generates your training plan (~52 sessions)
4. Use **Home** / **Train** tabs

To **move an existing account** from another machine, copy `prisma/dev.db` from the old machine into `prisma/dev.db` on the new one (with the API stopped).

---

## 7. Optional: AI Coach (Gemini)

Without a key, the coach uses built-in rule-based replies. For full AI:

1. Get a free key: [Google AI Studio](https://aistudio.google.com/)
2. Add to **root** `.env` (not `mobile/.env`):

   ```env
   GEMINI_API_KEY=your-key-here
   GEMINI_MODEL=gemini-2.5-flash
   ```

3. **Restart** the API server (`npm run dev:api`)

Open coach from **Home → Coach** or **Profile → AI Coach**.

---

## 8. Daily development workflow

**Terminal 1 — API:**

```bash
cd hyrox-training-planner
npm run dev:api
```

**Terminal 2 — Mobile:**

```bash
cd hyrox-training-planner/mobile
npx expo start
```

After changing `mobile/.env`, restart Expo with `npx expo start -c`.

After changing root `.env`, restart the API.

---

## 9. Useful commands

| Command | Where | Purpose |
|---------|-------|---------|
| `npm run dev:api` | Root | Start API on :3000 |
| `npm run dev:mobile` | Root | Start Expo from root script |
| `npm run db:push` | Root | Apply schema to SQLite |
| `npm run db:studio` | Root | Open Prisma DB GUI |
| `npx expo start -c` | `mobile/` | Start app, clear cache |
| `npx tsc --noEmit` | `mobile/` | Typecheck mobile |

---

## 10. Troubleshooting

### "Network request failed" / login fails on phone

- API running? Check [http://YOUR_IP:3000](http://YOUR_IP:3000) from the phone browser.
- `EXPO_PUBLIC_API_URL` uses **computer IP**, not `localhost`.
- Same Wi‑Fi; firewall allows port 3000.
- Restart Expo after `.env` changes.

### Expo Go SDK mismatch

Mobile app uses **Expo SDK 54**. Update Expo Go from the app store. If you see a version error, do not downgrade the project — upgrade Expo Go.

### Port 8081 already in use

Another Metro bundler is running. Kill it or press `Y` when Expo offers another port.

### Port 3000 already in use

```powershell
# Windows — find process on 3000
netstat -ano | findstr :3000
taskkill /PID <pid> /F
```

### "Complete your athlete profile first" (coach)

Finish onboarding so a training plan exists.

### Database errors after pull

```bash
npm run db:push
```

### Fonts / UI looks wrong after git pull

```bash
cd mobile
npm install
npx expo start -c
```

---

## 11. Environment files checklist

| File | Committed? | Purpose |
|------|------------|---------|
| `.env.example` | Yes | Template for root API env |
| `.env` | **No** | Your secrets, DB URL, Gemini key |
| `mobile/.env.example` | Yes | Template for mobile |
| `mobile/.env` | **No** | API URL for phone/emulator |
| `prisma/dev.db` | **No** | Local SQLite data |

Never commit `.env` or `dev.db`.

---

## 12. Project layout (quick reference)

```
hyrox-training-planner/
├── .env                 # API config (you create)
├── package.json         # Backend deps & scripts
├── prisma/
│   ├── schema.prisma    # Database models
│   └── dev.db           # SQLite file (created by db:push)
├── src/
│   ├── app/api/         # REST endpoints
│   └── lib/             # Plan generator, AI coach, auth
├── mobile/
│   ├── .env             # EXPO_PUBLIC_API_URL (you create)
│   ├── app/             # Expo Router screens
│   └── package.json     # Mobile deps (Expo 54)
├── SETUP.md             # This file
├── mobile/APP_GUIDE.md  # Screen docs & metric formulas
└── README.md            # Project overview
```

---

## 13. Verify everything works

1. API: browser opens `http://localhost:3000`
2. Mobile: Expo shows QR / bundler without red errors
3. Register a new account on the phone
4. Complete onboarding → land on Home with a Hyrox Score
5. Train tab shows scheduled workouts
6. (Optional) Coach → tap a suggestion → get a reply

If all six pass, the new machine is set up correctly.
