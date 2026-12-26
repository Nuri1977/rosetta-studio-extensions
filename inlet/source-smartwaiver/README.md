# Inlet source: Smartwaiver

Reads the signed waivers and waiver templates of a [Smartwaiver](https://www.smartwaiver.com) account into a warehouse, through the Smartwaiver API v4 (`https://api.smartwaiver.com/v4`), with an API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Smartwaiver's API documentation, in the shape it documents. This source has **not been run against a real Smartwaiver account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-smartwaiver-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Smartwaiver**, and fill in the form.

## Signing in

1. **API key**: in Smartwaiver, **My Account → API Keys**, create a key. It is sent as `Authorization: Bearer <key>`.
2. **Start date**: the first sync reads waivers signed from this day on, or all of them.

**Test source** lists the waiver templates (`GET /v4/templates`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Smartwaiver, My Account → API Keys: create a key. |
| Start date | none | Read waivers signed on or after this day (YYYY-MM-DD). Empty reads everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `waivers` | `waiver_id` | `created_on` | Every signed waiver: the participant's name, date of birth, minor flag, tags and flags (no answers to custom fields, no PDF) |
| `templates` | `template_id` |  | Every waiver template, with its web and kiosk links |

Waivers are asked for from the saved `created_on` (`fromDts`), so a later sync reads only waivers signed since; pages come 100 at a time through `offset`. Smartwaiver gives times as UTC text, which is written as UTC time. Check-ins and participant details of each waiver are not read. The API allows about 100 requests a minute; answers 429 are retried.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
