# Pocket Nutrition Tracker

Static, browser-based nutrition tracker focused on portability. Copy the folder anywhere, open `index.html` in a modern browser, and start logging without a server.

## Features

- **Day view**: add foods manually, from the bundled mock food database, or via photo-assisted macro estimates. Inline validation prevents negative macros and calories auto-calculate.
- **Dashboard**: stacked macro bars (protein/carbs/fats) with optional kcal line over rolling 14/30 days or custom ranges.
- **Data panel**: export the current day or any range to CSV (`date,food_name,protein_g,carbs_g,fats_g,kcal,source,sourceRef`) and create/import JSON backups with UTC timestamps.
- **Settings**: switch providers (Mock | FoodData Central | Nutritionix for search, Mock | OpenAI | Replicate for vision), toggle uploads, and store API keys locally in IndexedDB.
- **Offline-first**: state persisted in IndexedDB (`entriesByDay`, `settings`), mock catalog bundled in `/public/mock/foods.json`, File System Access API fallback to classic blob downloads.

## Getting Started

```bash
npm install
npm run dev
```

Visit the printed URL. Data is persisted locally, so you can refresh or close the tab without losing entries.

### Building & Portable Use

```bash
npm run build
```

The static output lands in `dist/`. Copy that folder anywhere (USB stick, cloud drive) and open `dist/index.html` in Chrome, Edge, or Firefox. Use hash-based routing to keep navigation working on `file://` URLs.

### Tests

Vitest covers core nutrition math and CSV export formatting:

```bash
npm test
```

Add additional tests under `src/**/*.test.ts` as needed.

## Provider Configuration

- **Mock catalog**: default, works offline. Stored in `public/mock/foods.json` (editable).
- **FoodData Central**: requires API key. Enter it in Settings → Food database.
- **Nutritionix**: requires App ID + App Key. Provide both values in Settings.
- **Vision providers**: Mock works offline. OpenAI and Replicate stubs illustrate request shapes; supply keys and extend the files in `src/services/vision.openai.ts` / `vision.replicate.ts` to enable real calls.

Keys never leave the browser: they are persisted alongside app data in IndexedDB.

## Project Structure

- `src/domain`: type models and macro utilities.
- `src/store`: Zustand store with IndexedDB persistence and migrations.
- `src/components`: UI building blocks (forms, charts, export tooling, toast system).
- `src/pages`: top-level routes (`Day`, `Dashboard`, `Data`, `Settings`).
- `src/services`: food database + vision provider adapters (mock + stubs for live APIs).
- `src/io`: CSV/JSON export helpers, date utilities, download abstraction.

## Notes & Limitations

- The mock vision service returns low-confidence guesses—always review before saving.
- External APIs run directly from the browser; some may require CORS-friendly proxies depending on provider policies.
- Large bundle warning from Vite is expected (Recharts + React). Split further if size becomes an issue.
