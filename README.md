# Drape

[![Tests](https://github.com/MidhaTahir/drape-mitgeeks/actions/workflows/test.yml/badge.svg)](https://github.com/MidhaTahir/drape-mitgeeks/actions/workflows/test.yml)

A modest outfit planner. Drape looks at today's weather where you are and plans an outfit from your own wardrobe,
then helps you plan a week, a trip or an occasion, and check a look with your partner or a friend.

**Live app:** https://drape-mitgeeks.lovable.app

## Features

- **Today:** a weather-aware outfit from your wardrobe, with each piece explained ("Keeps you warm at 9°C") and
  swappable.
- **Plans:** a seven-day view; occasion requests ("dinner on Friday") and trip planning for up to 14 days, using only
  pieces you own and saying so when something is missing.
- **Wardrobe:** your pieces by category, with style rules applied to every suggestion.
- **Check with partner:** an AI outfit check for a partner or friend.
- **Weather:** live forecast from Open-Meteo for your current location or a place you type.
- Optional Google sign-in.

## How it works

- TanStack Start (React, TypeScript) with Tailwind; Supabase for optional Google sign-in.
- Outfit and trip planning are plain TypeScript rules (`src/lib/stylist.ts`, `src/lib/data.ts`), so they are unit
  tested and work without an AI call.
- The partner check calls a language model through Lovable's AI gateway on the server (`src/lib/couple.functions.ts`);
  the gateway key never reaches the browser.
- Weather comes from the Open-Meteo geocoding and forecast APIs (`src/lib/weather.ts`), with the last location kept
  in the browser.

## How it was built

Built with [Lovable](https://lovable.dev), an AI app builder: I set the product, the planning rules and the design
direction in prompts, and Lovable wrote the code, which syncs to this repository.

## Run it

```
bun install        # or npm install
bun run dev
bun run test       # Vitest: planning rules, wardrobe data, weather and routing
```

Tests run on every push and pull request with GitHub Actions.
