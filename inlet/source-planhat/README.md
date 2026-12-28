# Inlet source: Planhat

Reads the companies, end users (contacts), licenses and team members of a [Planhat](https://www.planhat.com/) tenant into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Planhat's API documentation, in the shape it documents. This source has **not been run against a real Planhat account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-planhat-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Planhat**, and fill in the form.

## Signing in

**API token**: in Planhat, **Settings → Service Accounts → Add service account → Generate token**, with read access. It is sent as a bearer token.

**Test source** lists one company. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Planhat private app token: Settings → Service Accounts → Add service account → Generate token, with read access. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `companies` | `id` |  | Companies, with phase, health, MRR and ARR; custom fields in `custom` |
| `endusers` | `id` |  | End users (contacts) and their company |
| `licenses` | `id` |  | Licenses with their value, dates and renewal status |
| `users` | `id` |  | Planhat team members |

Every stream is read whole on each sync (1,000 records a page, sorted by id), so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
