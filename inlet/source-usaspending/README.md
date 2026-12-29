# Inlet source: USAspending

Reads U.S. federal awards (contracts, grants, loans, direct payments and more) with their recipient, agency, amounts, dates and industry codes, the top-tier agencies with their budgets, and spending by state from [USAspending.gov](https://www.usaspending.gov/) into a warehouse, through its public API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from USAspending's API documentation, in the shape it documents. This source has **not been run against a real USAspending account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-usaspending-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → USAspending**, and fill in the form.

## Signing in

The USAspending API needs no account or key. Choose the **Award type** group and, so fewer awards are read, an **Awarding agency** or a **Recipient**. Without them a week of contract changes across the government can be hundreds of thousands of awards.

**Test source** reads the agency list.

## Settings

| Field | Default | Notes |
|---|---|---|
| Award type | `contracts` | Which awards to read: contracts, idvs (indefinite delivery vehicles), grants, direct_payments, loans or other. USAspending searches one group at a time. |
| Awarding agency | none | Only awards of this top-tier agency, by its full name as in the agencies stream, like Department of Energy. |
| Recipient | none | Only awards whose recipient name or UEI matches this text. |
| Start date | none | Read awards changed on or after this day (YYYY-MM-DD). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `awards` | `generated_internal_id` | `last_modified_date` | Awards of the chosen type whose record changed, with recipient, agency, amounts, dates, place of performance and codes, one week at a time |
| `agencies` | `toptier_code` |  | Top-tier federal agencies with their budget authority, obligations and outlays |
| `states` | `fips` |  | Spending by state and territory, with the amount and number of awards |

`awards` reads one week at a time from the last change day it saw, 100 awards a request, sorted by award ID. Large searches can be slow; the core waits when it is told to slow down.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
