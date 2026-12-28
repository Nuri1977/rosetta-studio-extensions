# Inlet source: Companies House

Reads the UK companies you pick from [Companies House](https://www.gov.uk/government/organisations/companies-house), the UK register of companies (profile, registered office, SIC codes, status and accounts dates), their officers and their filing history, and, if you like, every company incorporated from a day on, into a warehouse, through the [Companies House public data API](https://developer.company-information.service.gov.uk/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Companies House's API documentation, in the shape it documents. This source has **not been run against a real Companies House account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-companies-house-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Companies House**, and fill in the form.

## Signing in

Companies House needs a free **REST API key**. Register on the Companies House developer hub, make an application for the live environment, and add a REST key to it; paste that key here. List **Company numbers** (8 characters, like 00445790 or SC123456), fill in **New companies from**, or both.

**Test source** reads the first company's profile.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A REST API key from a live application on the Companies House developer hub (see Signing in). |
| Company numbers | none | Companies to read, by their 8-character number, separated by commas, like 00445790,SC123456. |
| New companies from | none | Also read every company incorporated from this day on (YYYY-MM-DD), one day a request. Empty leaves the new companies stream out. |
| New companies: SIC codes | none | Only new companies with one of these SIC codes, separated by commas, like 62012,62020. |
| New companies: location | none | Only new companies whose registered office address has this word, like Manchester. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `companies` | `company_number` |  | One row per company you list: name, status, type, jurisdiction, incorporation and cessation dates, registered office, SIC codes, charges, insolvency and the next accounts and confirmation statement dates |
| `officers` | `company_number`, `officer_id`, `officer_role`, `appointed_on` |  | The officers of each company you list, current and resigned: name, role, appointment and resignation dates, nationality, occupation and country |
| `filing_history` | `company_number`, `transaction_id` |  | Each filing of each company you list: category, form type, date, description, pages and the document link |
| `new_companies` | `company_number` | `date_of_creation` | Companies incorporated from New companies from on, a day at a time, with their status, type, registered office and SIC codes |

Companies, officers and filings are read whole on each sync, 100 a request. New companies are read one incorporation day a request (at most 5,000 a day) and go on from two days before the last saved day. Companies House allows 600 requests every five minutes; the core waits and tries again when it says to slow down.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
