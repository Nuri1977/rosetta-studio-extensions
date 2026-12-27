# Inlet source: OnePageCRM

Reads the contacts, companies, deals, next actions and users of a [OnePageCRM](https://www.onepagecrm.com) account into a warehouse, through its API v3 (`app.onepagecrm.com/api/v3`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OnePageCRM's API documentation, in the shape it documents. This source has **not been run against a real OnePageCRM account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-onepagecrm-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OnePageCRM**, and fill in the form.

## Signing in

**User ID** and **API key**: in OnePageCRM, **Apps → API & Integrations → Configuration** shows both. They are sent as basic sign-in, and read what that user can see.

**Start date** (optional): contacts, deals and actions are read from this day on.

**Test source** reads the signed-in user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| User ID | required | In OnePageCRM, Apps → API & Integrations → Configuration: your user ID. |
| API key | required | Kept in Studio's keystore. On the same page: your API key. |
| Start date | none | Read contacts, deals and actions changed on or after this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` | `modified_at` | Contacts, with status, owner, tags, emails and custom fields |
| `companies` | `id` |  | Companies, with contact count and pending and won amounts |
| `deals` | `id` | `modified_at` | Deals, with stage, status, amounts and dates |
| `actions` | `id` | `modified_at` | Next actions (tasks) on contacts |
| `users` | `id` |  | Users of the account |

Lists page with page and per_page (100) until `max_page`. Contacts, deals and actions ask only for what changed since the last sync (`modified_since`); companies and users are a full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
