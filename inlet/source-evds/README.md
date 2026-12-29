# Inlet source: Central Bank of Türkiye (EVDS)

Reads series from the [Central Bank of the Republic of Türkiye](https://www.tcmb.gov.tr/)'s Electronic Data Delivery System (EVDS), such as exchange rates, interest rates and price indexes, with the data categories and each series' metadata, into a warehouse, through the [EVDS web service](https://evds2.tcmb.gov.tr/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from EVDS's API documentation, in the shape it documents. This source has **not been run against a real EVDS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-evds-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Central Bank of Türkiye (EVDS)**, and fill in the form.

## Signing in

Sign up for free on the EVDS site, copy the **API key** from your profile page and paste it here; it is sent in the key header. List the **Series** to read by their EVDS codes.

**Test source** reads the metadata of the first series.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. The API key from your EVDS profile page (sign up for free on the EVDS site). It is sent in the key header. |
| Series | required | EVDS series codes separated by commas, like TP.DK.USD.A.YTL (USD buying rate). |
| Start date | none | The first day of observations to read. Empty starts on Jan 1 2020. |
| API address | `https://evds2.tcmb.gov.tr/service/evds` | Where the EVDS API answers. Change it only if the bank moves the API. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `categories` | `category_id` |  | The EVDS data categories, in English and Turkish |
| `series` | `series_code` |  | Each series you pick: data group, names, frequency, aggregation and first and last day |
| `observations` | `series_code`, `date` | `date` | Each series' values by period, with the period as a day and as EVDS writes it |

Observations are read one series a request, from the start date or from the last saved period, which is read again so a revised figure replaces the old one. EVDS puts its parameters in the path joined by &, and answers one column per series; the hooks write the dates and turn the columns into rows. If the bank moves the API, change **API address**.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
