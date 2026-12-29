# Inlet source: Mapbox

Reads what a [Mapbox](https://www.mapbox.com/) account holds into a warehouse: map styles, tilesets with their size and status, datasets, uploads and the account's access tokens (their notes and scopes, never the tokens themselves).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mapbox's API documentation, in the shape it documents. This source has **not been run against a real Mapbox account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mapbox-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mapbox**, and fill in the form.

## Signing in

A **secret access token** (sk.…) from the Tokens page of your Mapbox account, with the scopes styles:list, tilesets:list, datasets:list, uploads:list and tokens:read, and the account's **username**. The token goes in the access_token query parameter.

**Test source** asks Mapbox whether the token is valid and shows whose it is.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access token | required | Kept in Studio's keystore. A secret token from the Tokens page of your Mapbox account, with the styles:list, tilesets:list, datasets:list, uploads:list and tokens:read scopes. |
| Username | required | The account's username, as in your Mapbox profile. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `styles` | `id` |  | One row per map style |
| `tilesets` | `id` |  | One row per tileset, with its size and status |
| `datasets` | `id` |  | One row per dataset, with its feature count |
| `uploads` | `id` |  | One row per upload |
| `tokens` | `id` |  | One row per access token: note, use and scopes (the token text is left out) |

Every stream is a full refresh. Lists page with the Link header Mapbox sends.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
