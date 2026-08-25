# Vehicle Telemetry Simulation

A browser-based vehicle telemetry dashboard built with HTML, CSS, and JavaScript. It simulates a connected vehicle by continuously updating speed, battery, fuel, temperature, GPS movement, route status, diagnostics, and trend charts.

## Features

- Live speed gauge, range estimate, power draw, and efficiency
- Battery, fuel, temperature, and GPS health cards with warning and critical states
- GPS route map with waypoints, destination, travel trace, and live vehicle marker
- Telemetry trend charts for speed and temperature
- Event stream driven by threshold-based alerts
- Responsive dashboard layout for desktop and smaller screens

## System Flow

```mermaid
flowchart LR
  A[Dashboard loads] --> B[Initialize telemetry and route data]
  B --> C[Render dashboard]
  C --> D[Telemetry tick every 900 ms]
  D --> E[Drift speed, battery, fuel, temperature, and GPS]
  E --> F[Evaluate warning and critical thresholds]
  F --> G[Update cards, charts, map, and event stream]
  G --> D
```

## Project Structure

```text
index.html                 Dashboard structure
styles.css                 Responsive visual design and state styling
script.js                  Telemetry simulation, rendering, maps, and alerts
server.js                  Lightweight local static file server
tests/telemetry.spec.js    Playwright end-to-end test suite
playwright.config.js       Firefox-focused Playwright configuration
artifacts/                 Stored browser-run reports and evidence
```

## Run the Dashboard

The page can be opened directly in a browser:

```text
index.html
```

To serve it locally after Node.js is available:

```powershell
npm install
npm run serve
```

Open `http://127.0.0.1:4173`.

## Tests

The project includes 20 Playwright browser tests for dashboard rendering, health metrics, route mapping, diagnostics, and live telemetry updates.

```powershell
npm install
npx playwright install firefox
npm run test:e2e
```

The Playwright configuration records video, retains traces on failure, and captures screenshots on failure. It is currently configured to use Firefox.

### Portable Node Environment

This repository includes scripts for a local portable Node runtime when it is present under `.tools`:

```powershell
. .\activate-node-env.ps1
.\run-playwright-local.ps1
```

## Test Evidence

Browser-run test reports are stored under [artifacts](artifacts):

- `browser-run-results.json`: 20 browser checks, all passed
- `video-run-results.json`: 10 isolated browser runs, all passed
- `dashboard-browser-run.png`: dashboard screenshot captured during execution

Generated videos, screenshots, local dependencies, and the portable runtime are excluded from version control through `.gitignore`.

## Thresholds

| Metric | Warning | Critical |
| --- | --- | --- |
| Speed | 121-170 km/h | Over 170 km/h |
| Temperature | 85-100 C | Over 100 C |
| Battery | 15-30% | Below 15% |
| Fuel | 10-20% | Below 10% |