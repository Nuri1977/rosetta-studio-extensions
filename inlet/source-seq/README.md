# Inlet source: Seq

Reads the structured log events, signals, saved SQL queries, dashboards, alerts and users of a [Seq](https://datalust.co/seq) log server into a warehouse, through Seq's HTTP API (`/api`). Seq runs on your own server, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Seq's API documentation, in the shape it documents. This source has **not been run against a real Seq account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-seq-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Seq**, and fill in the form.

## Signing in

**Seq address**: the address of your Seq server, such as `http://localhost:5341`.

**API key**: in Seq, open your user menu → **API keys** → **Add API key**, and give it the **Read** permission only. It is sent in the `X-Seq-ApiKey` header and kept in Studio's keystore.

**Event filter**: a Seq filter, such as `@Level = 'Error'`, to read only some events.

**Test source** reads the key's own user.

## Settings

| Field | Default | Notes |
|---|---|---|
| Seq address | required | The address of your Seq server, such as https://seq.example.com or http://localhost:5341. |
| API key | required | Kept in Studio's keystore. An API key with the Read permission, from your user menu → API keys → Add API key. |
| Event filter | none | A Seq filter that limits the events read, such as @Level = 'Error'. Leave empty for every event. |
| Start date | none | Read events from this date on the first sync, such as 2026-12-01. Leave empty for every event Seq keeps. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `events` | `id` | `timestamp` | Log events, with the rendered message, level, exception and every property |
| `signals` | `id` |  | Shared signals (saved filters) |
| `sql_queries` | `id` |  | Shared saved SQL queries |
| `dashboards` | `id` |  | Shared dashboards and their charts |
| `alerts` | `id` |  | Shared alerts |
| `users` | `id` |  | Seq users (needs a key whose user may see them) |

Events are read from the newest event time the last sync saw; Seq lists events newest first. The other streams are read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
