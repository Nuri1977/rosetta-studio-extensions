# Inlet source: World Bank

Reads development indicators (GDP, population, or any of the World Bank's thousands of others) by country and year, with countries, regions, income levels and data sources, from the [World Bank Indicators API](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392) into a warehouse.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the World Bank's API documentation, in the shape it documents. This source has **not been run against a real the World Bank account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-world-bank-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → World Bank**, and fill in the form.

## Signing in

The World Bank's API needs no account or key. Fill in the **Indicators** (codes from data.worldbank.org/indicator, like SP.POP.TOTL), and optionally **Countries** and a **Start year**.

**Test source** reads the first indicator's description.

## Settings

| Field | Default | Notes |
|---|---|---|
| Indicators | required | Indicator codes, separated by commas, like NY.GDP.MKTP.CD,SP.POP.TOTL (find them at data.worldbank.org/indicator). |
| Countries | none | Country codes (ISO 2 or 3 letters), separated by commas, like MK,DE. Empty reads all countries and regions. |
| Start year | `2000` | Read indicator values from this year on. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `indicator_values` | `indicator_id`, `country_id`, `date` |  | One row per indicator, country (or region) and year, with the value (empty years are kept as null) |
| `indicators` | `id` |  | The chosen indicators' names, units, sources and notes |
| `countries` | `id` |  | Countries and aggregates, with region, income level, lending type and capital |
| `regions` | `code` |  | Regions and other country groups |
| `income_levels` | `id` |  | Income level groups |
| `sources` | `id` |  | The World Bank's data sources (databases) |

Every stream is read whole each time; the World Bank revises past years, so a full read keeps them right.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
