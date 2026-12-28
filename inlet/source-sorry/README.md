# Inlet source: Sorry

Reads the status pages of a [Sorry](https://www.sorryapp.com/) account, and the notices, components and subscribers of each page, into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Sorry's API documentation, in the shape it documents. This source has **not been run against a real Sorry account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sorry-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Sorry**, and fill in the form.

## Signing in

**API token**: in Sorry, open your profile, then **API tokens**, and make a personal token. It is sent as a Bearer token.

**Test source** reads one status page. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A personal API token from Sorry (your profile, API tokens), sent as a Bearer token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `pages` | `id` |  | Status pages with subdomain, custom domain and time zone |
| `notices` | `id` |  | Notices (incidents and planned maintenance) of each page, with state and times |
| `components` | `id` |  | Components of each page and their state |
| `subscribers` | `id` |  | Subscribers of each page |

Every stream is read whole each sync; notices, components and subscribers ask once per status page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
