# Inlet source: Gravity Forms

Reads the forms and the form entries of a WordPress site that runs [Gravity Forms](https://www.gravityforms.com/) into a warehouse, through the plugin's REST API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Gravity Forms's API documentation, in the shape it documents. This source has **not been run against a real Gravity Forms account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gravity-forms-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Gravity Forms**, and fill in the form.

## Signing in

**Consumer key and secret**: in WordPress, open **Forms**, then **Settings**, then **REST API**, turn the API on and add a key with read access. Copy the consumer key and secret; they are sent with basic auth, so the site must use HTTPS. A WordPress user name and application password work the same way.

**Test source** lists the forms. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site address | required | The address of the WordPress site, such as https://www.example.com (Gravity Forms 2.4 or later, REST API v2 on). |
| Consumer key | required | Forms, Settings, REST API: add a key with read access and copy the consumer key. A WordPress user name also works here, with an application password below. |
| Consumer secret | required | Kept in Studio's keystore. The consumer secret shown with the key (or the application password). |
| Start date | none | Read entries made on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `forms` | `id` |  | Forms with their entry counts |
| `entries` | `id` | `created_at` | Active entries of every form; `answers` holds the answers keyed by field ID (`1`, `2.3`) |

Entries are read by the day they were made (`search` with `start_date`), and a day before the newest entry already read is read again; a later edit to an older entry is not picked up until a full refresh. Gravity Forms gives times in UTC without a zone, which are written as UTC times. Trashed and spam entries are left out.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
