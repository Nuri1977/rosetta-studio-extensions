# Inlet source: US Census Bureau

Reads the variables you pick from a [US Census Bureau](https://www.census.gov/) dataset, like the American Community Survey, for the geographies (states, counties, places and more) and years you pick, as one row per place and variable, with each variable's label and concept and the list of datasets of each year, into a warehouse, through the [Census Data API](https://www.census.gov/data/developers.html).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from US Census Bureau's API documentation, in the shape it documents. This source has **not been run against a real US Census Bureau account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-census-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → US Census Bureau**, and fill in the form.

## Signing in

The Census Data API works without an account for about 500 requests a day; for more, get a free key at [api.census.gov/data/key_signup.html](https://api.census.gov/data/key_signup.html) and paste it in **API key**. Pick the **Dataset** (like acs/acs5), **Years**, **Variables** and **Geography** (like state:*). For counties of one state, set **Geography** to county:* and **Within** to state:06.

**Test source** reads the first variable of the first year.

## Settings

| Field | Default | Notes |
|---|---|---|
| Dataset | required | The dataset path as the Census Data API writes it, like acs/acs5 (5-year American Community Survey), acs/acs1 or dec/pl. |
| Years | required | The vintages to read, separated by commas, like 2022,2023. |
| Variables | required | Variable names separated by commas, at most 49, like B01001_001E (total population) or B19013_001E (median household income). The dataset's variables page on api.census.gov lists them. |
| Geography | required | The geography to read, as the API's for clause, like state:*, county:* or us:1. |
| Within | none | Optional. The API's in clause, like state:06 to read only California's counties. |
| API key | none | Kept in Studio's keystore. Optional. A free key from api.census.gov/data/key_signup.html; without one the API allows about 500 requests a day. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `estimates` | `year`, `geo_id`, `variable` |  | One row per year, place and variable: the place's parts as geo_id, its name, the value as a number and as the API wrote it |
| `variables` | `year`, `name` |  | Each variable you pick, by year: label, concept, type, group and its attribute variables |
| `datasets` | `year`, `dataset` |  | Every dataset of each year: path, title, description, identifier, date changed and its API address |

Every stream is read whole on each sync, one request a year (and one a variable for labels). The ACS writes special negative numbers (like -666666666) for figures it can't give; those come as an empty value with the text kept in value_text.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
