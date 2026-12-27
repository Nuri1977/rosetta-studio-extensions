# Inlet source: Hospitable

Reads the properties, reservations and guest reviews of a [Hospitable](https://hospitable.com/) short-term rental account into a warehouse, through its Public API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Hospitable's API documentation, in the shape it documents. This source has **not been run against a real Hospitable account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-hospitable-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Hospitable**, and fill in the form.

## Signing in

**Personal access token**: in Hospitable, **Apps → API access → Access tokens**, then make a token with read access. It is sent as a bearer token.

**Test source** counts the properties. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. A personal access token: Apps → API access → Access tokens in Hospitable, with read access. |
| Start date | none | Read reservations arriving from this day (YYYY-MM-DD). Empty for one year back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `properties` | `id` |  | Listed and unlisted properties with their capacity and address |
| `reservations` | `id` |  | Reservations of each property arriving from the start date, with guest counts and status |
| `reviews` | `id` |  | Guest reviews of each property, with the host's response |

Reservations and reviews are read property by property (the reservations list needs a property). Every stream is read whole each sync; pick full refresh with overwrite, or append with dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
