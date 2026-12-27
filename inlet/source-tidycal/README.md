# Inlet source: TidyCal

Reads the bookings, booking types, contacts and teams of a [TidyCal](https://tidycal.com) account into a warehouse, through the TidyCal API (`https://tidycal.com/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from TidyCal's API documentation, in the shape it documents. This source has **not been run against a real TidyCal account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tidycal-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → TidyCal**, and fill in the form.

## Signing in

**Personal access token**: in TidyCal, **Integrations → Advanced → Manage API keys → Personal tokens → Create new token**. It is sent as `Authorization: Bearer <token>`.

**Test source** counts your booking types. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. In TidyCal, Integrations → Advanced → Manage API keys → Personal tokens → Create new token. |
| Include cancelled bookings | `true` | Also read bookings that were cancelled. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `bookings` | `id` |  | 100 a page, with the contact's name and email |
| `booking_types` | `id` |  | Your booking pages |
| `contacts` | `id` |  | 100 a page |
| `teams` | `id` |  | Teams you belong to |

Every stream is read whole on each sync, following the API's next page link. TidyCal allows 60 requests a minute; the core waits when it is told to.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
