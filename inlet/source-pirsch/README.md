# Inlet source: Pirsch

Reads the domains, daily visitor figures, and top pages, referrers, countries, browsers and operating systems of a [Pirsch Analytics](https://pirsch.io) account into a warehouse, through its API (`api.pirsch.io/api/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Pirsch's API documentation, in the shape it documents. This source has **not been run against a real Pirsch account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pirsch-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Pirsch**, and fill in the form.

## Signing in

**Access key**: in Pirsch, **Settings** → **Developer** → **Create client**, type **Access key** (it starts with `pa_`). A key made in a domain's settings reads only that domain. Read access is enough.

**Test source** reads the list of domains. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access key | required | Kept in Studio's keystore. In Pirsch, Settings → Developer (or a domain's Settings → Developer) → Create client, type Access key (starts with pa_). Read access is enough. |
| Visitors since | none | The first sync reads daily visitor figures from this date (YYYY-MM-DD); later syncs read only recent days. Empty means the last 365 days. |
| Top lists period (days) | `30` | Pages, referrers, countries, browsers and operating systems are totals over this many days up to today. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `domains` | `id` |  | Domains |
| `visitors_daily` | `domain_id`, `day` | `day` | Visitors, views, sessions and bounces per domain per day; recent days are read again on each sync, since today's figures still grow |
| `pages` | `domain_id`, `path` |  | Top pages over the period, with time spent |
| `referrers` | `domain_id`, `referrer` |  | Top referrers over the period (an empty referrer is direct traffic) |
| `countries` | `domain_id`, `country_code` |  | Visitors by country over the period |
| `browsers` | `domain_id`, `browser` |  | Visitors by browser over the period |
| `operating_systems` | `domain_id`, `os` |  | Visitors by operating system over the period |

Pages, referrers, countries, browsers and operating systems are totals over **Top lists period** up to the day of the sync, replaced on each sync; `period_from` and `period_to` say which days they cover. Pirsch shows numbers per day in the domain's time zone.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
