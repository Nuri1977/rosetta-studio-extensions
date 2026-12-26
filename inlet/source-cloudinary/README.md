# Inlet source: Cloudinary

Reads the images, videos, raw files, root folders and account usage of a [Cloudinary](https://cloudinary.com) product environment into a warehouse, through Cloudinary's Admin API (`https://api.cloudinary.com/v1_1/<cloud name>`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Cloudinary's API documentation, in the shape it documents. This source has **not been run against a real Cloudinary account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-cloudinary-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Cloudinary**, and fill in the form.

## Signing in

1. **Cloud name**: on the Cloudinary dashboard.
2. **API key** and **API secret**: in Cloudinary, **Settings → API Keys**. They are sent as HTTP basic auth.

**Test source** reads the account's usage. The secret is kept in Studio's keystore. The Admin API allows a few hundred calls an hour on free plans, and each sync uses one call per 500 assets.

## Settings

| Field | Default | Notes |
|---|---|---|
| Cloud name | required | The cloud name on the Cloudinary dashboard (Programmable Media → Dashboard). |
| API key | required | Settings → API Keys in Cloudinary. |
| API secret | required | Kept in Studio's keystore. The secret shown beside the API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `images` | `asset_id` |  | One row an image, keyed by asset id, with size, format, folder and tags |
| `videos` | `asset_id` |  | Same columns, with duration |
| `raw_files` | `asset_id` |  | Same columns, for other files |
| `folders` | `path` |  | Root folders only |
| `usage` | `last_updated` |  | One row a day the sync runs: plan, credits, storage and bandwidth used |

The Admin API has no filter for what changed, so every stream is read whole on each sync, 500 assets a page, following the cursor the API gives; the warehouse keeps one row an asset.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
