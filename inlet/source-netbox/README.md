# Inlet source: NetBox

Reads the sites, racks, devices, prefixes, IP addresses, VLANs, tenants and virtual machines of a [NetBox](https://netboxlabs.com) instance into a warehouse, through its REST API (`<your NetBox>/api`). It works with self-hosted NetBox and NetBox Cloud.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NetBox's API documentation, in the shape it documents. This source has **not been run against a real NetBox account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-netbox-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NetBox**, and fill in the form.

## Signing in

**NetBox address**: the address you open NetBox at, such as `https://netbox.example.com` (with or without `/api`).

**API token**: in NetBox, your user menu → **API Tokens → Add a token**. A read-only token is enough. Tokens that start with `nbt_` (NetBox 4.5 and later) are sent as `Authorization: Bearer <token>`, older ones as `Authorization: Token <token>`.

**Test source** reads the first site. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| NetBox address | required | The address of your NetBox, such as https://netbox.example.com. |
| API token | required | Kept in Studio's keystore. In NetBox, your user menu → API Tokens → Add a token. A read-only token is enough. Tokens that start with nbt_ are sent as Bearer, older ones as Token. |
| Start date | none | Only read objects changed on or after this day. Leave empty to read everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `sites` | `id` |  | Sites, with region, group and tenant ids |
| `racks` | `id` |  | Racks and where they stand |
| `devices` | `id` |  | Devices, with type, role, rack position and primary IP |
| `prefixes` | `id` |  | IP prefixes |
| `ip_addresses` | `id` |  | IP addresses and what they are assigned to |
| `vlans` | `id` |  | VLANs |
| `tenants` | `id` |  | Tenants |
| `virtual_machines` | `id` |  | Virtual machines, with CPU, memory and disk |

Every stream is read 1,000 at a time with `limit` and `offset`, and after the first sync only what changed since the last one, with `last_updated__gte`. Deleted objects are not seen; a full refresh picks them up. Status, family and similar choice fields keep their `value`; custom fields and tags stay as JSON.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
