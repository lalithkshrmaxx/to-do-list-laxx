# Mudichu — To-Do List App

A clean, white-and-blue to-do list app built with **React**, **Vite**, **Capacitor (Android)**, and **Supabase (Postgres + Auth + RLS)**.

## Download Signed Android APK (v1.1.0)
- **[Download Mudichu.apk](https://github.com/lalithkshrmaxx/to-do-list-laxx/raw/main/Mudichu.apk)** (`com.mudichu.todo`, release-signed, Android 8.0+)

## Features
- **Signature Opening Animation:** 3 floating task cards check off and collapse into the Mudichu emblem with a geometric spark burst and kinetic wordmark reveal.
- **Full-Page Task Creation & Editor:** Scheduled date presets (Today / Tomorrow / Next Week / custom date), optional reminder time, repeat habits, countdown timer, priority, category, subtasks checklist, and notes.
- **Recurring Tasks & Habits:** Repeat Daily, Weekdays, Weekly, or Monthly — checking one off schedules the next occurrence automatically.
- **Streaks & 7-Day Progress Chart:** Track your daily streak, best streak, total completed tasks, and weekly bar chart.
- **Mobile Swipe Gestures & Snooze:** Swipe right to mark Done, swipe left to snooze to Tomorrow, plus a 1-tap "Move all to Today" overdue banner.
- **Haptics & Celebration:** Tactile haptic feedback and a blue confetti burst when you finish 100% of today's tasks.
- **Android Home Screen Widget:** Live white & blue home screen widget showing today's top pending tasks.
- **Voice Quick-Add:** Speak tasks hands-free (with automatic *"today"* / *"tomorrow"* / *"next week"* date parsing).
- **Biometric & PIN App Lock:** Optional 4-digit PIN + Android Fingerprint/Face unlock.
- **Task Countdown Timers:** Per-task `MM:SS` countdown timer with Play/Pause/Reset and automatic notifications when time is up.
- **Smart Reminders:** Daily incomplete-tasks check-in + per-task reminders (automatically cancelled when completed).
- **Optional Cloud Account & Sync:** Works 100% offline, or sign in (Email + Password or Google) to back up and sync tasks across devices via Supabase Postgres with strict Row Level Security.
- **Play Store Assets Included:** `play-store/icon-512.png`, `play-store/feature-graphic.png`, and [PRIVACY_POLICY.md](PRIVACY_POLICY.md).

## Local Development

```bash
npm install
cp .env.example .env   # Fill in your Supabase URL and publishable key
npm run dev
```

### Android Release Build
```bash
npm run build
npx cap sync android
cd android
.\gradlew.bat assembleRelease bundleRelease
```
