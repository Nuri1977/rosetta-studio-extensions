# Inlet source: Nautobot

Reads the locations, racks, devices, interfaces, prefixes, IP addresses, VLANs, tenants and virtual machines of a [Nautobot](https://networktocode.com/nautobot/) instance into a warehouse, through Nautobot's REST API (`/api`, version 2). Nautobot usually runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Nautobot's API documentation, in the shape it documents. This source has **not been run against a real Nautobot account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nautobot-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Nautobot**, and fill in the form.

## Signing in

**Nautobot address**: the address of your Nautobot, such as `https://nautobot.example.com`. Studio must be able to reach it.

**API token**: in Nautobot, your user menu → **Profile** → **API Tokens** → **Add a token**. Turn write access off; reading is enough. It is sent as `Authorization: Token …` and reads what its user is allowed to view.

**Start date**: leave empty to read everything; otherwise only objects changed on or after that day are read.

**Test source** reads the status page. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Nautobot address | required | The address of your Nautobot, such as https://nautobot.example.com. |
| API token | required | Kept in Studio's keystore. In Nautobot, your user menu → Profile → API Tokens → Add a token. A token with write access turned off is enough. |
| Start date | none | Only read objects changed on or after this day. Leave empty to read everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `locations` | `id` |  | Locations (sites, buildings, rooms and other types), with parent and type |
| `racks` | `id` |  | Racks and their location |
| `devices` | `id` |  | Devices, with type, role, platform, location, rack and primary IPs |
| `interfaces` | `id` |  | Device interfaces |
| `prefixes` | `id` |  | IP prefixes, with namespace and VLAN |
| `ip_addresses` | `id` |  | IP addresses |
| `vlans` | `id` |  | VLANs |
| `tenants` | `id` |  | Tenants |
| `virtual_machines` | `id` |  | Virtual machines and their cluster |

Each stream asks only for objects whose `last_updated` is on or after the last sync, 500 a page, with related objects one level deep so that names come with their IDs. Deleted objects are not read; Nautobot's change log has them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
