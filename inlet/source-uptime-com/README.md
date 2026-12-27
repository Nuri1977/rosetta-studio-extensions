# Inlet source: Uptime.com

Reads the checks, alerts, outages, check tags and contact groups of an [Uptime.com](https://uptime.com) monitoring account into a warehouse, through its REST API (`uptime.com/api/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Uptime.com's API documentation, in the shape it documents. This source has **not been run against a real Uptime.com account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-uptime-com-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Uptime.com**, and fill in the form.

## Signing in

**API token**: in Uptime.com, **Settings → API → Get API token**. The token reads what its user can see.

**Test source** reads one check. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Uptime.com, Settings → API → Get API token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `checks` | `pk` |  | Checks, with type, address, interval, state and tags |
| `alerts` | `pk` |  | Alerts raised by checks, with the location and output |
| `outages` | `pk` |  | Outages, with how long they lasted and how many locations were down |
| `check_tags` | `pk` |  | Check tags |
| `contacts` | `pk` |  | Contact groups, by name only (their email and phone lists are not read) |

Lists follow the `next` link, 250 at a time. The API has no changed-since filter, so every stream is a full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
