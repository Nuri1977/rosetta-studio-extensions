# Inlet source: Cosmic

Reads the object types, objects and media of a [Cosmic](https://www.cosmicjs.com) bucket into a warehouse, through its API (`https://api.cosmicjs.com/v3`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Cosmic's API documentation, in the shape it documents. This source has **not been run against a real Cosmic account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-cosmic-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Cosmic**, and fill in the form.

## Signing in

**Bucket slug** and **Read key**: your bucket → **Settings → API keys**. The read key is sent as the `read_key` query parameter, which is how the API takes it.

**Include drafts**: also reads draft objects (`status=any`).

**Test source** reads the object types. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Bucket slug | required | Your bucket → Settings → API keys → Bucket slug. |
| Read key | required | Kept in Studio's keystore. Your bucket → Settings → API keys → Read key. |
| Include drafts | `false` | Also read draft objects (status=any). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `object_types` | `slug` |  | Object types and their metafields |
| `objects` | `id` |  | Objects of every object type, with their metadata as JSON |
| `media` | `id` |  | Media files |

Objects are read type by type and media 1,000 at a time with `limit` and `skip`. Every stream is a full refresh. Metadata is read with `depth=0`, so linked objects stay as ids.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
