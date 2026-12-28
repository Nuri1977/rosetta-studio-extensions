# Inlet source: Open States

Reads US state legislatures, the legislators of the states you pick (party, chamber, district and contact) and their bills (titles, subjects, latest actions and sponsors) into a warehouse, through the [Open States API v3](https://v3.openstates.org/docs) by Plural.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Open States's API documentation, in the shape it documents. This source has **not been run against a real Open States account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-openstates-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Open States**, and fill in the form.

## Signing in

Open States needs a free **API key**. Make an account on the Open States site and copy the key from your account's API key page. Then list the **States** to read, by two-letter code or name, like ca,ny.

**Test source** counts the states and territories.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your Open States API key, from your account on the Open States site (see Signing in). |
| States | required | The states to read, separated by commas, by their two-letter code or name, like ca,ny or North Carolina. |
| Bills updated from | none | Read bills updated from this day on (YYYY-MM-DD). Empty reads the last 90 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `jurisdictions` | `id` |  | One row per state, plus DC and Puerto Rico: name, division and when its bills and legislators last changed |
| `people` | `id` |  | The current legislators of each state you pick: party, chamber, district, role and email |
| `bills` | `id` | `updated_at` | Bills of each state you pick that changed since the last sync: session, identifier, title, chamber, subjects and the latest action |
| `bill_sponsorships` | `bill_id`, `name`, `classification` | `bill_updated_at` | Each sponsor of each of those bills, and whether they are a primary sponsor |

Jurisdictions and people are read whole on each sync. Bills are read oldest change first, 20 a request, from a day before where the last sync stopped. The free key is limited to a few requests a minute and a daily total, so keep the list of states short.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
