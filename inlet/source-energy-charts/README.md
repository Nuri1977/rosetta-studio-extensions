# Inlet source: Energy-Charts

Reads public net electricity generation by source (solar, wind, gas and the rest), day-ahead prices of the bidding zones you pick and yearly installed capacity of a country, into a warehouse, through the open [Energy-Charts API](https://api.energy-charts.info/) of [Fraunhofer ISE](https://www.energy-charts.info/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Energy-Charts's API documentation, in the shape it documents. This source has **not been run against a real Energy-Charts account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-energy-charts-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Energy-Charts**, and fill in the form.

## Signing in

Energy-Charts needs no account or key. Pick a **Country** (like de) and the **Bidding zones** for prices (like DE-LU). The data is free to use with credit to Energy-Charts (CC BY 4.0); check its license notes before you share it.

**Test source** reads the country's installed capacity.

## Settings

| Field | Default | Notes |
|---|---|---|
| Country | required | The country code for generation and capacity, like de, fr, at, ch or es (lowercase, as Energy-Charts writes it). |
| Bidding zones | `DE-LU` | Day-ahead price zones separated by commas, like DE-LU, FR, AT or NL. Empty reads no prices. |
| Start date | none | The first day of generation and prices to read. Empty starts 30 days ago; data comes every 15 minutes, so a long history is many rows. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `public_power` | `country`, `time`, `production_type` | `time` | One row per time and kind of generation, in MW (every 15 minutes in recent years) |
| `day_ahead_prices` | `bidding_zone`, `time` | `time` | One row per time and bidding zone: the day-ahead price and its unit |
| `installed_power` | `country`, `year`, `production_type` |  | Installed capacity of each kind of generation by year, in GW |

Generation is read a week a request and prices a zone a request, both going on from a day before the last saved time. Capacity is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
