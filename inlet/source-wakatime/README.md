# Inlet source: WakaTime

Reads your daily coding summaries, projects, goals and machines from [WakaTime](https://wakatime.com) into a warehouse, through the WakaTime API (`wakatime.com/api/v1`). It reads the account the API key belongs to.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from WakaTime's API documentation, in the shape it documents. This source has **not been run against a real WakaTime account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-wakatime-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → WakaTime**, and fill in the form.

## Signing in

**Secret API key**: copy it from [wakatime.com/settings/api-key](https://wakatime.com/settings/api-key). It is sent as WakaTime asks, base64 encoded in a Basic header.

**Start date**: the first day of summaries to read. Left empty, it is the last 14 days, which is all the free plan keeps; a paid plan keeps more.

**Test source** reads your user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Secret API key | required | Kept in Studio's keystore. From wakatime.com/settings/api-key (it starts with waka_). |
| Start date | none | The first day of summaries to read, as YYYY-MM-DD. Leave empty for the last 14 days, which is all the free plan keeps. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `summaries` | `date` | `date` | One row a day: total time and the time by project, language, editor, system, category and machine (as JSON lists); later syncs read again from the last day saved |
| `projects` | `id` |  | Projects you have coded in, with first and last heartbeat |
| `goals` | `id` |  | Your coding goals and their status |
| `machines` | `id` |  | Machines that sent heartbeats |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
