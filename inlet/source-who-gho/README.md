# Inlet source: WHO Global Health Observatory

Reads the health statistics that the World Health Organization publishes in its [Global Health Observatory](https://www.who.int/data/gho): the values of the indicators you pick (life expectancy, obesity, immunization and about two thousand more) by country, year, sex and other dimensions, plus the list of indicators and the countries, into a warehouse, through the [GHO OData API](https://www.who.int/data/gho/info/gho-odata-api).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the WHO Global Health Observatory's API documentation, in the shape it documents. This source has **not been run against a real the WHO Global Health Observatory account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-who-gho-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → WHO Global Health Observatory**, and fill in the form.

## Signing in

The GHO OData API is open and needs no account or key. Fill in the **Indicators** to read, and if you like the **Countries** and a **From year**.

**Test source** reads one value of the first indicator.

## Settings

| Field | Default | Notes |
|---|---|---|
| Indicators | `WHOSIS_000001` | Indicator codes to read values for, separated by commas, like WHOSIS_000001 (life expectancy at birth) or NCD_BMI_30A. The indicators stream lists every code. |
| Countries | none | Only these countries: three-letter ISO codes separated by commas, like MKD,ALB. Empty reads every country and region. |
| From year | none | Only values from this year on. Empty reads every year. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `observations` | `id` |  | One row per indicator value: the country or region, year, the dimensions (such as sex or age group), the value as published and as a number, and its range |
| `indicators` | `indicator_code` |  | Every indicator code with its name |
| `countries` | `code` |  | Every country, with the WHO region it belongs to |

Every stream is read whole on each sync, following the API's next links. An indicator for every country and year can be tens of thousands of rows; **Countries** and **From year** keep it small.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
