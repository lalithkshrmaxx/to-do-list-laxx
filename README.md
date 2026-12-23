# Mudichu — To-Do List App

A clean, white-and-blue to-do list app built with **React**, **Vite**, **Capacitor (Android)**, and **Supabase (Postgres + Auth + RLS)**.

## Download Signed Android APK (v1.0.0)
- **[Download Mudichu.apk](https://github.com/lalithkshrmaxx/to-do-list-laxx/raw/main/Mudichu.apk)** (`com.mudichu.todo`, release-signed, Android 8.0+)

## Features
- **Signature Opening Animation:** 3 floating task cards check off and collapse into the Mudichu emblem with a geometric spark burst and kinetic wordmark reveal.
- **Full-Page Task Creation & Editor:** Scheduled date presets (Today / Tomorrow / Next Week / custom date), optional reminder time, countdown timer, priority, category, subtasks checklist, and notes.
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
