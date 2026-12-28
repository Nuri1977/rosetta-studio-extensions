# Inlet source: Electricity Maps

Reads the grid zones of [Electricity Maps](https://www.electricitymaps.com/), and the hourly carbon intensity and power breakdown (consumption, production, imports and exports by source) of the zones you pick, into a warehouse, through the [Electricity Maps API](https://portal.electricitymaps.com/docs).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Electricity Maps's API documentation, in the shape it documents. This source has **not been run against a real Electricity Maps account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-electricity-maps-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Electricity Maps**, and fill in the form.

## Signing in

Make an account in the Electricity Maps app and copy your **API token** from its API settings. List the **Zones** to read, like DE,FR. A free token covers some zones only, and the history covers the last 24 hours.

**Test source** reads the latest carbon intensity of the first zone.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. Your token from the Electricity Maps app, under your account's API settings. |
| Zones | required | Zone codes separated by commas, like DE, FR, US-CAL-CISO or GB. Your token must have access to them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `zones` | `zone` |  | Every zone: code, name, country and the data your token can read for it |
| `carbon_intensity` | `zone`, `datetime` | `datetime` | One row per zone and hour: carbon intensity in gCO2eq/kWh, the emission factor type and whether it is estimated |
| `power_breakdown` | `zone`, `datetime` | `datetime` | One row per zone and hour: consumption, production, import and export totals and breakdowns by source, and the fossil-free and renewable shares |

Zones are read whole on each sync. History covers the last 24 hours, so sync at least once a day to keep every hour; later syncs keep the hours from the last saved one on.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
