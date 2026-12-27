# Inlet source: Device42

Reads the devices, IP addresses, buildings, customers and software of a [Device42](https://www.device42.com) appliance, the IT asset and CMDB system, into a warehouse, through its REST API (version 1.0). It only reads: it never adds, changes or removes a device.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Device42's API documentation, in the shape it documents. This source has **not been run against a real Device42 account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-device42-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Device42**, and fill in the form.

## Signing in

**Appliance address**: your main appliance, such as `https://device42.example.com`. **User name** and **Password**: a Device42 user with read access to the API, sent with HTTP basic sign-in.

**Test source** reads one building. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Appliance address | required | The address of your Device42 main appliance, such as https://device42.example.com. |
| User name | required | A Device42 user with read access to the API; a read-only user is enough. |
| Password | required | Kept in Studio's keystore. That user’s password. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `devices` | `device_id` |  | Every device, with its hardware, OS, customer, location and IP addresses |
| `ip_addresses` | `id` |  | Every IP address, with its subnet and device |
| `buildings` | `building_id` |  | Every building |
| `customers` | `id` |  | Every customer |
| `software` | `id` |  | Every software entry in the catalog |

Every stream is read whole on each sync, 100 records a page with `limit` and `offset`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
