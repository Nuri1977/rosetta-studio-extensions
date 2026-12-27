# Inlet source: AdGuard Home

Reads the DNS query log, clients, filter lists, DNS rewrites and statistics of an [AdGuard Home](https://adguard.com/adguard-home/overview.html) server into a warehouse, through AdGuard Home's own API (`/control`). AdGuard Home runs on your own network, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from AdGuard Home's API documentation, in the shape it documents. This source has **not been run against a real AdGuard Home account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-adguard-home-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → AdGuard Home**, and fill in the form.

## Signing in

**Server address**: the address you open AdGuard Home's dashboard at, such as `http://192.168.1.2:3000`. Studio must be able to reach it.

**Username** and **Password**: the user you sign in to the dashboard with; they are sent with basic auth, so use https:// if Studio reaches the server over a network you do not trust.

**Test source** reads the server status. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open AdGuard Home at, such as http://192.168.1.2:3000. |
| Username | required | The AdGuard Home user you sign in with. |
| Password | required | Kept in Studio's keystore. That user's password. |
| Query log page size | `500` | Query log entries asked for at a time. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `query_log` | `time`, `client`, `question_name`, `question_type` | `time` | DNS queries, newest first, read back only to the last sync; keyed by time, client and question |
| `clients` | `name` |  | Clients you set up, with their settings |
| `auto_clients` | `ip` |  | Clients AdGuard Home found on its own (from ARP, DHCP, rDNS or WHOIS) |
| `filter_lists` | `id` |  | Block lists and their rule counts |
| `rewrites` | `domain`, `answer` |  | DNS rewrites |
| `stats` | `read_at` |  | The totals and top lists of AdGuard Home's statistics period, as of the last sync (one row, replaced each sync) |

AdGuard Home keeps the query log only as long as its log retention setting says, so sync more often than that to keep every query.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
