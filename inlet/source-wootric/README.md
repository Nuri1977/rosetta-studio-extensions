# Inlet source: Wootric

Reads the end users, the survey responses (NPS, CSAT, CES) and the declines of a [Wootric](https://www.wootric.com/) account, now part of InMoment, into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Wootric's API documentation, in the shape it documents. This source has **not been run against a real Wootric account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-wootric-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Wootric**, and fill in the form.

## Signing in

**Client ID** and **Client secret**: in Wootric, open **Settings**, then **API**, and copy both. The source trades them for an access token (client credentials) and renews it when it runs out. Pick **eu** as the region for an account on app.wootric.eu.

**Test source** asks for one end user. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Client ID | required | From Wootric (Settings, API), for the account to read. |
| Client secret | required | Kept in Studio's keystore. The secret shown with the client ID. |
| Region | `us` | us for app.wootric.com, eu for app.wootric.eu. |
| Start date | none | Read what was created since this day (YYYY-MM-DD). Empty for one year back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `end_users` | `id` | `created_at` | End users, with their properties, by when they were created |
| `responses` | `id` | `created_at` | Survey responses: score, comment and tags |
| `declines` | `id` | `created_at` | Surveys the end user dismissed |

Each stream is read in 30-day windows of creation time, oldest first, because the API stops at page 30. An end user whose properties change later is not read again; a full refresh reads them all.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
