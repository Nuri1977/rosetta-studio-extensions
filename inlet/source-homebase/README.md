# Inlet source: Homebase

Reads the locations, employees, scheduled shifts and timecards of a [Homebase](https://joinhomebase.com/) account into a warehouse, through its public API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Homebase's API documentation, in the shape it documents. This source has **not been run against a real Homebase account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-homebase-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Homebase**, and fill in the form.

## Signing in

**API key**: in Homebase, open **Settings**, then **Integrations**, then **API keys**, and make one (the API comes with some Homebase plans only). It is sent as a bearer token, with Homebase's version header.

**Test source** lists the locations. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from Homebase (Settings, Integrations, API keys, on a plan with API access). Sent as a bearer token. |
| Start date | none | Read shifts and timecards from this day (YYYY-MM-DD). Empty for 90 days back; shifts up to 30 days ahead are read too. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `locations` | `uuid` |  | Every location |
| `employees` | `location_uuid`, `id` |  | Employees of each location, with their job and wage |
| `shifts` | `id` |  | Scheduled shifts of each location, from the start date to 30 days ahead |
| `timecards` | `id` |  | Timecards of each location, with breaks and labor |

Employees, shifts and timecards are read for each location. Shifts and timecards are read whole each sync for the range from the start date (90 days back when empty), so a later edit or approval is picked up. An employee who works at two locations has a row for each.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
