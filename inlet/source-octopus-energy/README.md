# Inlet source: Octopus Energy

Reads the energy products of [Octopus Energy](https://octopus.energy/) (UK), the unit rates and standing charges of a tariff such as Agile, and the half-hourly consumption of your smart meter into a warehouse, through the [Octopus Energy REST API](https://developer.octopus.energy/rest/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Octopus Energy's API documentation, in the shape it documents. This source has **not been run against a real Octopus Energy account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-octopus-energy-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Octopus Energy**, and fill in the form.

## Signing in

Products and tariff rates are open. For your own **consumption**, fill in your **API key** (Personal details > API access in your Octopus account), your **Meter point** (MPAN for electricity, MPRN for gas) and the **Meter serial number**; the key is sent as the user name of Basic sign-in. Fill in a **Tariff code** to read its rates; a code starting with G is read as gas.

**Test source** reads your consumption when a meter is filled in, else the products.

## Settings

| Field | Default | Notes |
|---|---|---|
| Tariff code | none | A tariff to read rates for, like E-1R-AGILE-24-10-01-C (electricity) or G-1R-VAR-22-11-01-C (gas); it is on your bill or in your account. Empty reads products only. |
| API key | none | Kept in Studio's keystore. Your API key, from Personal details > API access in your Octopus account. Only needed for consumption. |
| Meter point | none | Your electricity MPAN or gas MPRN, for consumption. |
| Meter serial number | none | Your meter serial number, for consumption. |
| Start date | none | Read rates and consumption from this day on (YYYY-MM-DD). Empty reads the last 90 days. |
| Days read again | `1` | Each sync reads this many days before the last one read again, as meters send readings late. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `code` |  | Every Octopus Energy product on sale, with its term and whether it is variable, green or a tracker |
| `unit_rates` | `tariff_code`, `valid_from`, `payment_method` | `valid_from` | The tariff's unit rates in pence per kWh, by the time they apply (half-hourly for Agile) |
| `standing_charges` | `tariff_code`, `valid_from`, `payment_method` | `valid_from` | The tariff's standing charges in pence per day, by payment method |
| `consumption` | `meter_point`, `interval_start` | `interval_start` | Your meter's use in each half hour (kWh for electricity; gas meters may report cubic metres) |

Unit rates, standing charges and consumption are read from where the last sync ended, less the days read again; a meter's readings often arrive a day late. Without a tariff code or a meter, those streams are left out.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
