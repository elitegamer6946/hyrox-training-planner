# HYROX Plan — Performance Design System

Elite athletic telemetry aesthetic. Dark mode only. Sharp geometry. Performance-first.

## Design Language

- Formula 1 telemetry dashboard
- Professional sports analytics platform
- Modern gaming progression system
- Elite endurance athlete training app

**Not:** generic wellness app, soft pastels, rounded friendly UI.

## Color Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `background` | `#0A0A0A` | App background |
| `surface` | `#161616` | Cards, panels |
| `border` | `#242424` | Dividers, outlines |
| `primary` | `#FF5A1F` | Energy orange — CTAs, score, active |
| `secondary` | `#00E5FF` | Telemetry cyan — analytics, accents |
| `success` | `#22C55E` | Completion, readiness |
| `warning` | `#F59E0B` | Alerts, strength metrics |
| `textPrimary` | `#FFFFFF` | Headlines, metrics |
| `textSecondary` | `#9CA3AF` | Labels, metadata |

## Typography

- **Metric Hero** — 56–72px, weight 800, negative letter-spacing
- **Heading** — uppercase, weight 800, letter-spacing 0.5
- **Label** — 11px uppercase, letter-spacing 1.5
- Numbers dominate. Labels recede.

## Components (`src/components/design/`)

| Component | Purpose |
|-----------|---------|
| `AppScreen` | Safe area + scroll container |
| `Surface` | Card panel with variants |
| `Metric` | Large numerical display |
| `CTA` | Primary/secondary action button |
| `HyroxScoreCard` | Hero performance score |
| `RacePath` | HYROX station progression track |
| `ProgressRing` | SVG circular metric |
| `AnalyticsChart` | Line/bar telemetry charts |
| `PerformanceCard` | Analytics stat tile |
| `Leaderboard` | Rankings table |
| `AthleteHeader` | Home screen header |
| `DivisionProgress` | Division tier progression |

## Navigation

```
(auth)/welcome → login | register
(app)/
  index        — HOME (dashboard)
  workouts     — TRAIN (program list)
  train/[id]   — Full-screen live training mode
  analytics    — Performance analytics
  rankings     — Leaderboard + divisions
  profile      — Athlete card
  coach        — AI coach (hidden tab)
  onboarding   — Setup (hidden tab)
```

## Screens

1. **Home** — HYROX Score hero, today's training, race countdown, weekly activity, race path
2. **Train** — Session list + full-screen training mode with live timer
3. **Analytics** — Rings, performance cards, charts, race prediction
4. **Rankings** — Global/local/division ranks, division progression
5. **Profile** — Athlete card with performance index

## Animations

- Score card glow pulse (Reanimated)
- Message fade-in (coach)
- Timer pulse during training
- Station completion glow on race path
