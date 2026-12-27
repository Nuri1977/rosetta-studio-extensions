# Inlet source: OwnerRez

Reads the properties, bookings and guests of an [OwnerRez](https://www.ownerrez.com/) vacation rental account into a warehouse, through its API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OwnerRez's API documentation, in the shape it documents. This source has **not been run against a real OwnerRez account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ownerrez-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OwnerRez**, and fill in the form.

## Signing in

**Account email and personal access token**: in OwnerRez, **Settings → API Integrations → Personal Access Tokens**, then make a token (it starts with `pt_`). Both are sent as HTTP basic auth.

**Test source** counts the properties. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Account email | required | The email address you sign in to OwnerRez with. |
| Personal access token | required | Kept in Studio's keystore. A personal access token (starts with pt_): Settings → API Integrations → Personal Access Tokens in OwnerRez. |
| Start date | none | Read bookings changed and guests added since this day (YYYY-MM-DD). Empty for one year back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `properties` | `id` |  | Rental properties with their size and address |
| `bookings` | `id` | `updated_utc` | Bookings and blocks, with dates, guests and amounts |
| `guests` | `id` | `created_utc` | Guests with their emails, phones and addresses as JSON |

Bookings are read from the start date or the last saved change (`since_utc`); guests from when they were added (`created_since_utc`), so later edits to an older guest are not read again. Properties are read whole each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
