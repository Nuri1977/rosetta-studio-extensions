# Inlet source: Elexon Insights (BMRS)

Reads Great Britain's electricity market data, half hour by half hour (generation by fuel type, system buy and sell prices with the net imbalance volume, and demand outturn) into a warehouse, through the [Elexon Insights Solution](https://bmrs.elexon.co.uk/) (BMRS) API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Elexon's API documentation, in the shape it documents. This source has **not been run against a real Elexon account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-elexon-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Elexon Insights (BMRS)**, and fill in the form.

## Signing in

The Elexon Insights API is open and needs no account or key.

**Test source** reads the demand of two days ago.

## Settings

| Field | Default | Notes |
|---|---|---|
| Start date | none | Read from this settlement day on (YYYY-MM-DD). Empty reads the last 30 days. |
| Days read again | `2` | Each sync reads this many days before the last saved half hour again, as figures are revised. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `generation_by_fuel` | `start_time`, `fuel_type` |  | Generation of each fuel type (gas, wind, nuclear, biomass, each interconnector and more) in each half hour, in MW |
| `system_prices` | `settlement_date`, `settlement_period` |  | The system sell and buy prices of each half hour, the net imbalance volume, adjustments and accepted volumes |
| `demand_outturn` | `settlement_date`, `settlement_period` |  | Initial national and transmission demand outturn of each half hour, in MW |

Generation and demand are read a week a request, system prices a day a request, by settlement day, and each sync goes on from **Days read again** before the last saved half hour, as Elexon revises figures.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
