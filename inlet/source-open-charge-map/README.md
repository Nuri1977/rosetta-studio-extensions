# Inlet source: Open Charge Map

Reads the electric vehicle charging stations of the countries you choose from [Open Charge Map](https://openchargemap.org/), the open registry of charging locations, with addresses, coordinates, usage cost, each connector's type, power and status, and the operators, connector types and status types they refer to, into a warehouse, through its API v3.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Open Charge Map's API documentation, in the shape it documents. This source has **not been run against a real Open Charge Map account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-open-charge-map-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Open Charge Map**, and fill in the form.

## Signing in

Sign in on openchargemap.org, open **My Profile → My Apps**, register an app and copy its **API key**. Fill in the **Countries** as two-letter codes.

**Test source** reads one station.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your Open Charge Map API key (My Profile, My Apps, after signing in on openchargemap.org); it is sent in the X-API-Key header. |
| Countries | required | Two-letter country codes whose stations to read, separated by commas, like MK,AL,RS. |
| Operator IDs | none | Only stations of these network operators (Open Charge Map operator IDs), separated by commas. Empty reads every operator. |
| Start date | none | Read stations changed on or after this day (YYYY-MM-DD). Empty reads every station of the countries. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `charging_stations` | `id` | `date_last_status_update` | Stations, with operator, usage type, status, cost, number of points, address, coordinates and dates |
| `connections` | `id` | `date_last_status_update` | Each connector of each station, with type, level, current, amps, volts, power and status |
| `operators` | `id` |  | Network operators, with website and phone |
| `connection_types` | `id` |  | Connector and plug types |
| `status_types` | `id` |  | What each status ID means, and whether it is operational |

`charging_stations` and `connections` read the stations changed since the last sync, 1,000 a request in ID order. Stations removed from Open Charge Map stay in the warehouse until a full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
