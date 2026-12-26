# Inlet source: Oh Dear

Reads the monitored sites, their checks and broken links, and the status pages of an [Oh Dear](https://ohdear.app) team into a warehouse, through Oh Dear's REST API (`https://ohdear.app/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Oh Dear's API documentation, in the shape it documents. This source has **not been run against a real Oh Dear account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-oh-dear-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Oh Dear**, and fill in the form.

## Signing in

1. **API token**: in Oh Dear, your profile → **API tokens → Create token**. It is sent as `Authorization: Bearer <token>`.

**Test source** reads the signed-in user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Oh Dear, your profile → API tokens → Create token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `sites` | `id` |  | Monitored sites with the summary of their latest checks |
| `checks` | `id` |  | Each check of each site (uptime, certificate health, broken links and so on) with its latest result |
| `broken_links` | `site_id`, `crawled_url`, `found_on_url` |  | Broken links found on each site's last crawl, one row a link and the page it was found on |
| `status_pages` | `id` |  | Status pages with the sites on them as JSON |

The API has no filter for what changed, so every stream is read whole on each sync; broken links are read one site at a time. The warehouse keeps one row a record.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
