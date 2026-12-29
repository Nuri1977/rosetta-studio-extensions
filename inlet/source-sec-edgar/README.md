# Inlet source: SEC EDGAR

Reads the companies you choose, with their recent filings and the financial facts they reported in XBRL, and the SEC's list of tickers, from the U.S. Securities and Exchange Commission's [EDGAR](https://www.sec.gov/edgar) system into a warehouse, through its public APIs.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SEC EDGAR's API documentation, in the shape it documents. This source has **not been run against a real SEC EDGAR account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sec-edgar-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SEC EDGAR**, and fill in the form.

## Signing in

EDGAR's APIs need no account or key, but the SEC asks every program to send a **User-Agent** with your organization and a contact email, and blocks requests without one. Fill in the **CIKs** of the companies (search them on sec.gov). The SEC allows at most 10 requests a second; the core waits when it is told to slow down.

**Test source** reads the first company.

## Settings

| Field | Default | Notes |
|---|---|---|
| CIKs | required | SEC Central Index Keys of the companies, separated by commas, like 320193. Leading zeros may be left out. |
| User-Agent | required | Your organization and a contact email, like "Sample Corp admin@sample.com". The SEC asks every program to send this and blocks requests without it. |
| Facts to keep | none | XBRL concept names to keep in company_facts, separated by commas, like Revenues,Assets,NetIncomeLoss. Empty keeps every fact. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `companies` | `cik` |  | The chosen companies, with industry code, filer category, tickers, exchanges and addresses |
| `filings` | `cik`, `accession_number` |  | Each company's recent filings (up to the last 1,000 or a year), with form, dates and document address |
| `company_facts` | `row_key` |  | Every value each company reported in XBRL (us-gaap, dei ...), one row per value and period, kept to the chosen concepts |
| `tickers` | `cik`, `ticker` |  | The SEC's list of tickers with their CIK and company name |

Every stream is read whole on each sync. `filings` holds the recent filings EDGAR lists in its submissions answer; older ones are not read. A company's `company_facts` can be tens of thousands of rows; set **Facts to keep** to read fewer.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
