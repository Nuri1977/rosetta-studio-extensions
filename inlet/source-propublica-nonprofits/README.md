# Inlet source: ProPublica Nonprofit Explorer

Reads US nonprofit data from ProPublica's [Nonprofit Explorer API](https://projects.propublica.org/nonprofits/api) into a warehouse: the tax-exempt organizations a search finds (by words in the name, state and major category), and for the organizations you choose, their IRS details and every Form 990 filing with revenue, expenses, assets and liabilities.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ProPublica's API documentation, in the shape it documents. This source has **not been run against a real ProPublica account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-propublica-nonprofits-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ProPublica Nonprofit Explorer**, and fill in the form.

## Signing in

Nothing: the API is public and needs no key.

**Test source** runs a small search.

## Settings

| Field | Default | Notes |
|---|---|---|
| Search | none | Words to search organization names for, such as museum. Empty with no state and no category leaves the organizations stream out. |
| State | none | Optional. A two-letter state code, such as NY, to narrow the search. |
| Category | none | Optional. A major NTEE group from 1 to 10, such as 1 (arts, culture and humanities) or 4 (health), to narrow the search. |
| Organizations | none | EINs (employer identification numbers), separated by commas, such as 13-1624100, to read the details and filings of. Empty leaves those streams out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `ein` |  | One row per organization the search finds: EIN, name, city, state, NTEE code, 501(c) subsection and whether filings are on file |
| `organization_details` | `ein` |  | One row per chosen organization: IRS business master file details such as address, ruling date, codes, asset, income and revenue amounts |
| `filings` | `ein`, `tax_period`, `form_type` |  | One row per chosen organization, tax period and form: revenue, expenses, assets, liabilities, officer pay share, PDF link and the whole filing as JSON |

Every stream is read whole on each sync. The search pages from page 0 and the API caps how many pages a search gives, so narrow a large search by state or category. The data comes from the IRS and is published as ProPublica gets it.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
