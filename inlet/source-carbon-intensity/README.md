# Inlet source: Carbon Intensity (GB)

Reads the half-hourly carbon intensity of electricity in Great Britain, as forecast and as measured, nationally and for each region, with the mix of fuels it was made from and the carbon factor of each fuel, from the [Carbon Intensity API](https://carbonintensity.org.uk/) (run by the National Energy System Operator with the University of Oxford and others) into a warehouse.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the Carbon Intensity API's API documentation, in the shape it documents. This source has **not been run against a real the Carbon Intensity API account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-carbon-intensity-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Carbon Intensity (GB)**, and fill in the form.

## Signing in

The Carbon Intensity API is open and needs no account or key. Pick a **Start date**; empty reads the last 30 days.

**Test source** reads the intensity of the current half hour.

## Settings

| Field | Default | Notes |
|---|---|---|
| Start date | none | Read from this day on (YYYY-MM-DD; data starts in May 2018). Empty reads the last 30 days. |
| Hours read again | `24` | Actual values arrive after the half hour, so each sync reads this many hours before the last one read again. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `national_intensity` | `from` | `from` | Each half hour in Great Britain: forecast and actual grams of CO2 per kWh, and the index (very low to very high) |
| `generation_mix` | `from`, `fuel` | `from` | Each half hour and fuel: its share of generation in percent |
| `regional_intensity` | `from`, `region_id` | `from` | Each half hour and region: forecast intensity, index and generation mix |
| `intensity_factors` | `fuel` |  | Grams of CO2 per kWh for each fuel |

The three half-hourly streams read up to 14 days a request, up to now. The actual national value arrives after the half hour, so each sync reads **Hours read again** before the last half hour read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
