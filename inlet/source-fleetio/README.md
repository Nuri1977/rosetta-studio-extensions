# Inlet source: Fleetio

Reads the vehicles, contacts, issues, fuel entries and service entries of a [Fleetio](https://www.fleetio.com/) account into a warehouse, through its REST API (v1).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Fleetio's API documentation, in the shape it documents. This source has **not been run against a real Fleetio account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-fleetio-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Fleetio**, and fill in the form.

## Signing in

**API key** and **Account token**: in Fleetio, **Account menu → Integrations → API Keys → Add API Key**; the page shows the account token beside it. The key is sent as `Authorization: Token …` and the account token in the `Account-Token` header, as Fleetio asks.

**Test source** lists one vehicle. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Fleetio API key: Account menu → Integrations → API Keys → Add API Key. |
| Account token | required | The account token shown on the same API Keys page; it says which Fleetio account to read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `vehicles` | `id` |  | Vehicles, with their status, type, group and latest meter reading |
| `contacts` | `id` |  | Contacts: employees, technicians and operators |
| `issues` | `id` |  | Issues, with their state, priority and vehicle |
| `fuel_entries` | `id` |  | Fuel entries |
| `service_entries` | `id` |  | Service entries, with labor and parts totals |

Every stream is read whole on each sync (100 records a page, by cursor), so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
