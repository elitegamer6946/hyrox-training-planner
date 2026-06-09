# HYROX Training Planner — Mobile App Guide

This document explains every screen in the mobile app, where data comes from, how metrics are calculated, and how to use the AI Coach.

---

## Quick start

| Requirement | What to do |
|-------------|------------|
| Backend API | From project root: `npm run dev:api` |
| Mobile app | From `mobile/`: `npx expo start -c` |
| Phone access | Set `EXPO_PUBLIC_API_URL` in `mobile/.env` to your computer's LAN IP (not `localhost`) |
| AI Coach (smart replies) | Add `GEMINI_API_KEY` to the **root** `.env` (see [AI Coach](#ai-coach) below) |

---

## App flow

```
Launch → Auth check
  ├─ Not logged in → Welcome → Login / Register
  ├─ Logged in, no plan → Onboarding → generates training plan
  └─ Logged in, has plan → Home (tab bar)
```

---

## Auth screens

### Welcome
- **Purpose:** Entry point for new users.
- **Actions:** Create account or log in.
- **Data:** Static marketing copy only.

### Login / Register
- **Purpose:** Authenticate with the backend.
- **API:** `POST /api/auth/mobile/login`, `POST /api/auth/mobile/register`
- **After login:** Checks dashboard — sends you to Onboarding if no plan exists, otherwise Home.

---

## Onboarding

- **Purpose:** Collect athlete profile and generate a personalized multi-week HYROX plan.
- **API:** `POST /api/onboarding`

**You provide:**
| Field | Used for |
|-------|----------|
| Fitness level (beginner / intermediate / advanced) | Workout difficulty, run distances, strength reps |
| Race date | Plan length, phase timing (base → build → peak → taper) |
| Days per week (3–6) | Weekly session pattern |
| Session duration | Scales estimated minutes |
| Gym access + equipment | Filters available exercises |
| Goals (optional) | Stored on profile |

**What gets created:**
- A `TrainingPlan` with ~12 weeks of workouts (run, strength, HYROX simulation, recovery, mixed).
- Each workout has a title, type, intensity, scheduled date, and a list of **exercises** (name, sets, reps, duration, distance, notes).

**Phases** (automatic based on weeks until race):
- **Base** — aerobic foundation + basic strength
- **Build** — heavier HYROX-specific work
- **Peak** — race simulations, higher intensity
- **Taper** — reduced volume before race day

---

## Tab: Home

### What you see
1. **Header** — greeting, profile avatar, **Coach** button
2. **Hyrox Score card** — overall performance number + division badge
3. **Today's session** (or next upcoming if nothing today) — title, duration, intensity, task list with silhouettes
4. **Link** — "View full program" → Train tab

### Data sources
| Item | Source |
|------|--------|
| Today's / next workout | `GET /api/dashboard` → `todaysWorkout` or first item in `upcoming` |
| Exercises | Parsed from workout JSON stored at plan generation |
| Score & division | Computed client-side in `mobile/src/lib/metrics.ts` |

### Calculations (Home)

**Hyrox Score** — composite 100–999:
```
levelBoost     = 25 (beginner) | 50 (intermediate) | 80 (advanced)
consistency    = completionRate (% of all plan workouts done)
runningScore   = min(100, completed_run_sessions × 12 + completionRate × 0.3)
strengthScore  = min(100, completed_strength_sessions × 14 + avgRating × 8)
enduranceScore = min(100, completed_hyrox_simulations × 18 + completed_runs × 6)
recoveryScore  = min(100, 100 − missed_workouts × 12 − [penalty if avg effort > 4])

hyroxScore = round(
  levelBoost
  + consistency × 2.2
  + runningScore × 0.8
  + strengthScore × 0.7
  + enduranceScore × 1.1
  + recoveryScore × 0.4
)
```

**Division** (from score):

| Division | Min score |
|----------|-----------|
| Rookie | 0 |
| Contender | 400 |
| Competitor | 550 |
| Elite | 700 |
| Pro | 820 |
| World Qualifier | 900 |

**Readiness** (shown in score footer when race date exists):
```
readiness = completionRate × 0.5 + recoveryScore × 0.3 + raceProximityBonus
raceProximityBonus = 20 if >14 days | 10 if 7–14 days | 5 if ≤7 days
```

**Completion rate** (backend):
```
completionRate = round(completed_workouts / total_plan_workouts × 100)
```

---

## Tab: Train

### What you see
1. **Next up** — hero card for the next incomplete workout with full task preview
2. **Upcoming** — compact list of future sessions (tap to open)
3. **Completed** — past finished sessions with date and effort rating

### Data source
- `GET /api/workouts` — all workouts for your plan, ordered by date

### Workout types
| Type | Typical content |
|------|-----------------|
| `run` | Easy runs, tempo, race-pace intervals |
| `strength` | Squats, sled work, carries, wall balls |
| `hyrox_simulation` | Run + station circuits mimicking race format |
| `recovery` | Walk, foam roll, mobility |
| `mixed` | Combined run + strength in one session |

### Task list
Each exercise shows:
- **Silhouette icon** — mapped from exercise name (run, SkiErg, sled, etc.)
- **Prescription** — e.g. `4 sets × 10-12`, `500m`, `1 km`
- **Guide** — from exercise `notes` in the plan, or built-in tips in `workout-utils.ts`
- **"Show N more exercises"** — expands hidden tasks

---

## Live Training (`train/[id]`)

Full-screen session mode when you tap **Start training**.

### What you see
- Elapsed timer (starts automatically)
- Current task highlight with silhouette
- Full session plan with guides
- **Pause / Resume**, **Next task**, **Finish session**

### On finish
- `POST /api/workouts/{id}/complete` — marks workout done, optional effort rating
- Backend may **auto-adjust** upcoming high-intensity sessions if you've missed workouts (`adjustPlanForMissedWorkouts`)

### Note on live metrics
Heart rate, pace, distance, and calories in older builds were **simulated placeholders**. The current session focuses on the real exercise list and timer.

---

## Tab: Stats (Analytics)

### What you see
1. **Four index cards** — Running, Strength, Endurance, Recovery
2. **Sessions completed per week** — bar chart (last 6 weeks)
3. **Race prediction** — projected finish time

### Data sources
| Item | Source |
|------|--------|
| Index scores | Same formulas as Profile (client-side `metrics.ts`) |
| Weekly chart | `GET /api/progress` → `weeklyProgress` |
| Race prediction | Client-side formula (see below) |

### Weekly volume chart
Backend groups workouts by `weekNumber`:
```
For each week:
  completed = count of workouts marked complete
  scheduled = count of workouts in that week
  rate      = completed / scheduled × 100
```
Chart displays **completed** count per week, labels `W1`, `W2`, … (last 6 weeks only).

### Race prediction
```
baseMinutes = 92 (beginner) | 78 (intermediate) | 68 (advanced)
improvement = (hyroxScore / 1000) × 18
predicted     = baseMinutes − improvement
```
Displayed as `MM:SS` (e.g. `75:42`). This is an **estimate**, not a guarantee — it improves as your Hyrox Score rises.

---

## Tab: Rank

### What you see
1. **Global / Local / Division rank** — three summary tiles
2. **Division progression** — progress bar toward next division
3. **Global leaderboard** — top mock athletes + your row
4. **Local leaderboard** — shortened list

### Important: mock vs real
- **Leaderboard names and top scores are mock data** for demo purposes.
- **Your row** uses your real name and computed Hyrox Score.
- **Ranks are derived formulas**, not live worldwide rankings:

```
globalRank   = max(1, round(42000 − hyroxScore × 38))
localRank    = max(1, round(840 − hyroxScore × 0.7))
divisionRank = max(1, round(2100 − hyroxScore × 2.1))
```

Higher score → lower (better) rank number.

---

## Tab: Profile

### What you see
1. **Hero** — name, division badge, Hyrox Score, best time, completion %
2. **Performance index** — Running, Strength, Endurance, Consistency (same sub-scores as Analytics)
3. **Athlete profile** — level, training phase, email
4. **AI Coach** button, **Sign out**

### Best time
Same value as **Race prediction** on Analytics (`racePrediction` in metrics).

---

## AI Coach

### How to open
1. **Home** — tap **Coach** (top right)
2. **Profile** — tap **AI Coach**
3. Coach is a hidden tab (not in bottom bar) — only reachable via those buttons

### What it does
Chat interface that answers HYROX training questions using **your real plan context**:
- Fitness level, race date, days/week
- Current phase (base / build / peak / taper)
- Completed vs total workouts, missed sessions
- Recent chat history (last 6 messages)

### Two modes

| Mode | When | Quality |
|------|------|---------|
| **Gemini AI** | `GEMINI_API_KEY` set in root `.env` | Natural, contextual replies |
| **Rule-based fallback** | No API key or Gemini error | Keyword-matched canned advice |

### Setup for full AI (recommended)

1. Get a free key: [Google AI Studio](https://aistudio.google.com)
2. Add to **`hyrox-training-planner/.env`** (project root, not mobile):
   ```
   GEMINI_API_KEY=your-key-here
   GEMINI_MODEL=gemini-2.5-flash
   ```
3. Restart the API server: `npm run dev:api`
4. Ensure phone can reach API (`EXPO_PUBLIC_API_URL` in `mobile/.env`)

### Example questions to ask (especially for you now)

Since you're early in the plan (~2% completion, Rookie division):

| Ask this | Why it's useful |
|----------|-----------------|
| "How am I progressing?" | Gets completion %, days to race, current phase |
| "I haven't started many workouts — where should I begin?" | Prioritization advice |
| "What should I focus on in base phase?" | Phase-specific guidance |
| "Explain my next HYROX Intro Circuit" | Station and pacing tips |
| "Wall ball & sled tips" | Technique for race stations |
| "Missed workouts — what now?" | Recovery strategy (also triggers plan auto-adjust on complete) |
| "How do I improve my Hyrox Score?" | Which session types move each index |
| "Managing fatigue" | Recovery vs push decisions |

Tap the **suggestion chips** on the empty coach screen to send pre-written questions instantly.

### What the coach knows about you
When you send a message, the backend builds context from your database profile:
```
Athlete: {fitnessLevel}, race on {date}, trains {daysPerWeek} days/week
Plan phase: {phase}. Completed {n}/{total}. Missed: {missed}.
```
Gemini receives this + your question. Rule-based mode pattern-matches keywords (missed, tired, pace, nutrition, progress, sled, wall ball).

### Chat persistence
Messages are saved in SQLite via Prisma (`CoachMessage` table) and reload when you reopen the coach screen.

---

## Exercise silhouettes

Icons are chosen from exercise name keywords:

| Keywords | Icon type |
|----------|-----------|
| run, jog, km, tempo | Run |
| ski | SkiErg |
| sled push | Sled push |
| sled pull | Sled pull |
| burpee | Burpee |
| row | Rowing |
| farmer, carry | Farmers carry |
| lunge, sandbag | Lunges |
| wall ball | Wall balls |
| squat, deadlift, strength | Strength |
| walk, recovery, foam | Recovery |
| mobility, stretch | Mobility |

---

## API reference (mobile)

| Endpoint | Used by |
|----------|---------|
| `GET /api/dashboard` | Home, Profile, Analytics, Rank |
| `GET /api/workouts` | Train, Live session, metrics |
| `GET /api/progress` | Analytics weekly chart |
| `POST /api/workouts/{id}/complete` | Finish session |
| `GET /api/coach` | Load chat history |
| `POST /api/coach` | Send coach message |
| `POST /api/onboarding` | Create plan |

---

## Known limitations (honest)

1. **Leaderboards** — mock competitors; ranks are formula-based, not real-world.
2. **Hyrox Score & indices** — heuristic model for motivation/tracking, not an official HYROX rating.
3. **Race prediction** — estimate from score + level, not GPS or race history.
4. **Wearables** — no Apple Health / Garmin integration yet; live HR/pace were simulated.
5. **Today's workout** — only shows if `scheduledDate` equals today; otherwise shows **next upcoming** session.
6. **AI Coach** — requires API server running; Gemini requires root `.env` key.

---

## Improving your numbers (practical)

| Goal | What to do |
|------|------------|
| Raise Hyrox Score | Complete more workouts, especially runs and HYROX simulations |
| Raise Running index | Complete `run` type sessions |
| Raise Strength index | Complete `strength` sessions; rate effort after finishing |
| Raise Endurance index | Complete `hyrox_simulation` sessions |
| Raise Consistency | Don't skip scheduled days; completion % is direct |
| Raise Recovery index | Avoid missing workouts; don't over-rate effort (4–5) every session |
| Better race prediction | Score increases → predicted time drops |

Use **AI Coach** after completing (or missing) a week of training for personalized next steps.
