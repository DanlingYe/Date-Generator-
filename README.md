# Sakura Bunny Dates (Rochester, NY)

A cherry blossom and cute bunny-themed React Native (Expo) mobile app that picks from 50 Rochester, NY date ideas and cozy indoor rest days based on weather, time of day, and available time.

## Features
- **Smart Filters:** Filter by weather (Sunny, Cloudy, Rainy, Snowy), time of day (Morning, Afternoon, Evening, Night), and duration.
- **Cozy Rest Days:** Toggle stay-inside & do-nothing days or switch to Sleepy Bunny Mode Only.
- **Full Date Details:** Displays items needed, estimated cost, drive time, and physical activity difficulty.
- **Cherry Blossom & Bunny UI:** Animated falling sakura petals and pastel pink theme.

## Setup & Running Locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the Expo server:
   ```bash
   npx expo start
   ```
3. Scan the QR code with the **Expo Go** app on iOS or Android.

## GitHub Actions
Pushing to `main` or `master` automatically triggers `.github/workflows/build.yml` to verify dependencies and export a compiled bundle artifact.
