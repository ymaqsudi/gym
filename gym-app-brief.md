# GYMTracker — Project Brief

## What This Is

A clean, minimal workout tracking app built for people who take progressive overload seriously. Not a beginner app. Not a social fitness platform. Just a fast, beautiful tool for logging exactly what happened in the gym — set by set — and surfacing whether you're actually getting stronger over time.

Built by a lifter, for lifters who are tired of switching between apps that are either too bloated or too dumb.

---

## The Problem

Every serious lifter knows that progressive overload is the mechanism of growth. But the apps that exist either:

- Assume all sets are equal (3x8 @ 185 — as if every set felt the same)
- Log the data but never surface anything useful from it
- Are so feature-heavy they get in the way

The reality is messier. Set 1 you hit 185x8. Set 2 you grind out 185x6. Set 3 you drop to 175x5. That data matters — and right now it lives in a Google Sheet, a notes app, or nowhere.

---

## The Goal

Build a web + mobile app that:

1. Lets you plan a program on the web (clean, fast, desktop-friendly)
2. Lets you log each set individually at the gym from your phone
3. Syncs instantly between both
4. Shows you per-set trends over time — not just your best lift, but whether your 3rd set is getting stronger

That last part is the real insight. If your Set 1 is growing but Set 3 keeps dropping, your endurance or recovery is the limiting factor — not your strength. No app shows you this clearly.

---

## Core Features (V1)

**Programs**
- Create a weekly training program
- Define days and assign exercises
- Set target sets, reps, and weight per exercise

**Workout Logger**
- Start a session from your program
- Log each set individually — weight, reps, optional note
- Deviate from the plan freely (reality wins over the program)
- Check off sets as you go

**History & Progress**
- View past sessions
- For any exercise, see a per-set trend chart across recent sessions
- Plain language insight: "Your Set 3 on Bench has gained 10 lbs in 3 weeks"

---

## What This Is Not (V1)

- No social features
- No built-in programs or coaches
- No AI recommendations
- No marketplace
- No gamification

Do three things. Do them really well.

---

## Tech Stack

| Layer | Tool |
|---|---|
| Web app | Next.js |
| Mobile app | React Native (Expo) |
| Auth + Database + Sync | Supabase |
| Styling | Tailwind CSS |

Supabase handles auth and real-time sync between web and mobile with the same JS SDK — write the data logic once, it works everywhere.

---

## Data Model

```
User
  └── Programs
        └── ProgramDays (e.g. Monday — Push)
              └── ProgramExercises (Bench Press, target 3x8 @ 185)

WorkoutSessions
  └── SessionExercises
        └── Sets (weight, reps, note, completed)
```

A session is pre-filled from the program but fully editable. What you actually did always takes precedence.

---

## Build Order

1. **Web app first** — faster to build, easier to design, used for program planning
2. **Supabase schema** — nail the data model before touching mobile
3. **Mobile app second** — the logging companion, built on the same data layer
4. **Per-set analytics last** — once real data exists, build the trend views

---

## Why Build This

Primarily: a learning project. A full-stack web + mobile app with auth, real-time sync, and polished UI is a serious portfolio piece that demonstrates every skill a product-focused engineering role wants to see.

Secondarily: the app I actually want to use.

If it ever gets good enough to share — great. But that's not the goal. The goal is to build something complete, clean, and genuinely useful for myself.

---

*Started: March 2026*
