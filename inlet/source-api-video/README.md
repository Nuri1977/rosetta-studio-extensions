# Inlet source: api.video

Reads the videos, live streams, players and webhooks of an [api.video](https://api.video) project into a warehouse, through the api.video API (`https://ws.api.video`, or `https://sandbox.api.video` for the sandbox), with an API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from api.video's API documentation, in the shape it documents. This source has **not been run against a real api.video account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-api-video-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → api.video**, and fill in the form.

## Signing in

1. **API key**: in the api.video dashboard, **API keys**, copy the project's key. It is sent as the Basic auth user name with an empty password.
2. **Sandbox**: turn on for a sandbox key.

**Test source** asks for one video (`GET /videos?pageSize=1`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In the api.video dashboard, API keys: copy the key of the project (production or sandbox). |
| Sandbox | `false` | Read the sandbox environment (sandbox.api.video) instead of production. Turn on for a sandbox key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `videos` | `video_id` |  | Every video of the project, with its tags, metadata and asset links as JSON |
| `live_streams` | `live_stream_id` |  | Every live stream; its stream key is never read |
| `players` | `player_id` |  | Every player |
| `webhooks` | `webhook_id` |  | Every webhook and the events it listens to |

Pages come 100 records at a time. The API has no filter for what changed, so every stream is read whole on each sync. Analytics are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
