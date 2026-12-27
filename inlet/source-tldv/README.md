# Inlet source: tl;dv

Reads the recorded meetings of a [tl;dv](https://tldv.io/) workspace, and the transcript of each, into a warehouse, through its public API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from tl;dv's API documentation, in the shape it documents. This source has **not been run against a real tl;dv account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tldv-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → tl;dv**, and fill in the form.

## Signing in

**API key**: in tl;dv, open **Settings**, then **Personal settings**, then **API keys**, and make one (the API comes with some tl;dv plans only). It is sent in the `x-api-key` header.

**Test source** reads the newest meeting. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from tl;dv (Settings, Personal settings, API keys; on a plan with API access). Sent in the x-api-key header. |
| Start date | none | Read meetings held since this day (YYYY-MM-DD). Empty for one year back. |
| Read transcripts | `true` | Also read the transcript of each meeting (one request per meeting). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `meetings` | `id` | `happened_at` | Meetings, by when they were held, with organizer and invitees |
| `transcript_lines` | `meeting_id`, `start_time` | `meeting_happened_at` | Each spoken line of each meeting read, with speaker and start and end second |

Meetings are read from the start date (one year back when empty) or the last saved meeting time, with `from`. Transcripts are read, one request each, for meetings held after the newest meeting whose transcript was saved (meetings still being processed when first read are not read again); switch **Read transcripts** off to skip them. Transcripts hold what was said in the meetings, so check who may read the warehouse.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
