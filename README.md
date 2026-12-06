# Ride Hailing

> Project #90 - [Manzi's 100 GitHub Projects Roadmap](https://github.com/Manzi-ol)

A ride-hailing demo: estimate a fare with distance, base rate and time-of-day surge, match the nearest available driver, then follow the ride from requested to completed.

## Features

['Fare estimate from base fare, per-km rate and distance', 'Time-of-day surge pricing (morning, evening and late night)', 'Nearest available driver matching', 'Ride state progression from requested to completed', 'Ride history kept in localStorage', 'Driver list that frees a driver when a ride finishes']

## Stack

Next.js 14 (App Router), React 18, plain CSS. All data is local or seeded; no API key is required to run or test.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Test and build

```bash
npm test
npm run build
```

`npm test` runs the pure logic with `node --test`; no browser or server is needed.

## Layout

| File | Purpose |
|------|---------|
| `app/page.js` | Interactive page |
| `lib/logic.mjs` | Pure, tested business logic |
| `tests/logic.test.mjs` | Tests |

## How it works

`estimateFare()` is a pure function of distance and surge, and `nearestDriver()` filters available drivers and sorts by distance. The page stores rides and driver availability in React state and mirrors them to localStorage, so the demo is fully offline.

---

Built by [Manzi](https://github.com/Manzi-ol) - Phase 5: Flagship & Portfolio-Level.
