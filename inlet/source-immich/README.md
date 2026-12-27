# Inlet source: Immich

Reads the assets (photos and videos, as metadata), albums, people, tags and users of an [Immich](https://immich.app) server into a warehouse, through its API (`/api`). No photo or video file is downloaded.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Immich's API documentation, in the shape it documents. This source has **not been run against a real Immich account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-immich-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Immich**, and fill in the form.

## Signing in

**Immich address**: the address you open Immich at.

**API key**: in Immich, your avatar → **Account Settings** → **API Keys** → **New API Key**. Read permissions on assets, albums, people, tags and users are enough. Immich lists the key owner's own library, plus albums shared with them.

**Test source** reads who the key belongs to. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Immich address | required | The address you open Immich at, such as https://photos.example.com. |
| API key | required | Kept in Studio's keystore. In Immich, your avatar → Account Settings → API Keys → New API Key. Read permissions on assets, albums, people, tags and users are enough. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `assets` | `id` | `updated_at` | The key owner's assets, trashed ones included, read only since the last sync (by update time) |
| `albums` | `id` |  | Albums the key owner owns or that are shared with them |
| `people` | `id` |  | Recognised people, hidden ones included |
| `tags` | `id` |  | Tags |
| `users` | `id` |  | Users of the server (name and email) |

Albums, people, tags and users have no changed-since filter, so they are read whole on each sync. Locations and camera details (EXIF) are not read yet.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
