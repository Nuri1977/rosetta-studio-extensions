# Inlet source: Kutt

Reads the short links, their visit stats and the domains of a [Kutt](https://kutt.it) account into a warehouse, through its API (`<your Kutt>/api/v2`). It works with kutt.it and self-hosted Kutt.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Kutt's API documentation, in the shape it documents. This source has **not been run against a real Kutt account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kutt-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kutt**, and fill in the form.

## Signing in

**API key**: in Kutt, **Settings → API → Generate key**. It is sent as `X-API-KEY`.

**Kutt address**: leave `https://kutt.it`, or give the address of your own Kutt.

**Read link stats**: turn off to skip the one stats request per link.

**Test source** reads one link. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Kutt, Settings → API → Generate key. |
| Kutt address | `https://kutt.it` | Leave as is for kutt.it; for your own Kutt give its address. |
| Read link stats | `true` | Also read each link's visit stats (one request per link). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `links` | `id` |  | Short links, with target, domain, visit count and expiry |
| `link_stats` | `id` |  | Each link's visit stats (all time and last month) as JSON |
| `domains` | `id` |  | Custom domains of the account |

Links are read 50 at a time with `limit` and `skip`. Every stream is a full refresh, as the API has no changed-since filter. Link passwords are never read, only whether a link has one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
