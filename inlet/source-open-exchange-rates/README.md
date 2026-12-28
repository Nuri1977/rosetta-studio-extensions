# Inlet source: Open Exchange Rates

Reads the latest and daily historical exchange rates, the currency list and your plan's usage from [Open Exchange Rates](https://openexchangerates.org/) into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Open Exchange Rates's API documentation, in the shape it documents. This source has **not been run against a real Open Exchange Rates account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-open-exchange-rates-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Open Exchange Rates**, and fill in the form.

## Signing in

Make an **App ID** on openexchangerates.org (Account → App IDs) and paste it in. It is sent as the `app_id` parameter. The free plan only allows **USD** as the base currency and about 1,000 requests a month; one day of history is one request.

**Test source** reads your plan's usage.

## Settings

| Field | Default | Notes |
|---|---|---|
| App ID | required | Kept in Studio's keystore. Your Open Exchange Rates App ID (openexchangerates.org/account/app-ids). |
| Base currency | `USD` | Three-letter base currency. Plans below Developer only allow USD. |
| Currencies | none | Three-letter codes separated by commas, like EUR,GBP,JPY. Empty reads every currency. |
| Start date | none | Read daily historical rates from this day on (YYYY-MM-DD), up to yesterday. Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `latest_rates` | `currency` |  | The latest rate of each currency against the base, one row per currency |
| `historical_rates` | `date`, `currency` | `date` | The end-of-day rate of each currency, one request per day |
| `currencies` | `code` |  | Currency codes with their names, inactive and alternative ones included |
| `usage` | `app_id` |  | Your App ID's plan and how many requests are left this month |

`historical_rates` reads one request a day from the last day it saw up to yesterday, so a long start date uses many requests of your monthly quota. A rate is the price of one unit of the base currency in the other currency.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
