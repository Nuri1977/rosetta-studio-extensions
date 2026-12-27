# Inlet source: wger

Reads your weight entries, workout sessions and logs, nutrition plans and diary, and body measurements from [wger](https://wger.de), the open source fitness and nutrition tracker, into a warehouse, through its REST API (`/api/v2`). It works with the public server at wger.de and with your own.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from wger's API documentation, in the shape it documents. This source has **not been run against a real wger account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-wger-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → wger**, and fill in the form.

## Signing in

**Address**: `https://wger.de` for the public server (the default), or the address of your own server.

**API key**: in wger, the user menu → **API key → Generate new key**.

**Test source** reads one weight entry. The key is sent as `Authorization: Token …` and kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Address | `https://wger.de` | https://wger.de for the public server, or the address of your own wger server. |
| API key | required | Kept in Studio's keystore. In wger, the user menu → API key → Generate new key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `weight_entries` | `id` |  | Body weight over time |
| `workout_sessions` | `id` |  | Workout sessions, with notes and how they felt |
| `workout_logs` | `id` |  | Each logged set: exercise, repetitions, weight and reps in reserve |
| `nutrition_plans` | `id` |  | Nutrition plans and their goals |
| `nutrition_diary` | `id` |  | Logged food, by plan and meal |
| `measurement_categories` | `id` |  | Your measurement categories (waist, body fat and so on) and their units |
| `measurements` | `id` |  | Measurements in each category |

Every stream is read whole each time, 100 a page, following the API's next links. Ingredients, meals and exercises are kept as their wger IDs. The fields follow wger 2.4 and later, where workouts became routines; on an older server the routine and session columns stay empty.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
