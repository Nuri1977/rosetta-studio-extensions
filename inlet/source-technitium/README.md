# Inlet source: Technitium DNS

Reads the zones, zone records, DHCP leases, installed DNS apps and dashboard totals of a [Technitium DNS Server](https://technitium.com/dns/) into a warehouse, through its HTTP API (`/api`). Technitium runs on your own machines, so the address is yours to give, and it only reads.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Technitium DNS's API documentation, in the shape it documents. This source has **not been run against a real Technitium DNS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-technitium-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Technitium DNS**, and fill in the form.

## Signing in

**Web console address**: the address of the Technitium web console, such as `http://dns.example.com:5380`. Studio must be able to reach it.

**API token**: in the web console, open your user menu (top right) → **Create API Token**. The token does not expire. It is sent as the `token` query parameter and kept in Studio's keystore. A user in the Administrators group can read everything; other users need view permission on Zones, DHCP, Apps and Dashboard.

**Dashboard period**: the period the `dashboard_totals` row covers.

**Test source** lists the zones.

## Settings

| Field | Default | Notes |
|---|---|---|
| Web console address | required | The address of the Technitium DNS Server web console, such as http://dns.example.com:5380. |
| API token | required | Kept in Studio's keystore. A non-expiring API token, made from your user menu → Create API Token in the web console. |
| Dashboard period | `LastDay` | The period the dashboard totals cover: LastHour, LastDay, LastWeek, LastMonth or LastYear. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `zones` | `name` |  | Every zone, with type, DNSSEC state and SOA serial |
| `zone_records` | `zone`, `name`, `type`, `rdata_text` |  | Every record of each zone that is not internal, with its data as JSON; keyed by zone, name, type and data |
| `dhcp_leases` | `scope`, `hardware_address` |  | DHCP leases of every scope |
| `apps` | `name` |  | Installed DNS apps |
| `dashboard_totals` | `period` |  | One row with the dashboard's query totals for the chosen period, replaced each sync |

Technitium's API has no change filter, so every stream is read whole on each sync. DHCP lease times are kept as the text Technitium writes, in the server's own format and time zone.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
