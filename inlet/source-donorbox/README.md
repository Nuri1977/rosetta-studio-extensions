# Inlet source: Donorbox

Reads the campaigns, donations, donors, recurring plans, events and tickets of a [Donorbox](https://donorbox.org/) organization into a warehouse, through its API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Donorbox's API documentation, in the shape it documents. This source has **not been run against a real Donorbox account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-donorbox-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Donorbox**, and fill in the form.

## Signing in

**Login email and API key**: in Donorbox, **Account → API & Zapier Integration**. The API is a paid add-on; turn it on there first. Both are sent as HTTP basic auth.

**Test source** asks for one campaign. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Login email | required | The email address you sign in to Donorbox with. |
| API key | required | Kept in Studio's keystore. Your Donorbox API key: Account → API & Zapier Integration (the API add-on must be on). |
| Start date | none | Read donations from this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `campaigns` | `id` |  | Every fundraising campaign with its goal and total raised |
| `donations` | `id` | `donation_date` | Every donation, oldest first, with its campaign and donor |
| `donors` | `id` |  | Every donor with their contact details and totals |
| `plans` | `id` |  | Recurring donation plans |
| `events` | `id` |  | Ticketed events |
| `tickets` | `id` |  | Tickets sold for events |

Donations are read from the start date or the last saved donation date (`date_from`). The other streams are read whole each sync; pick full refresh with overwrite, or append with dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
