# Inlet source: LoyaltyLion

Reads the customers, point activities and point transactions of a [LoyaltyLion](https://loyaltylion.com/) loyalty program into a warehouse, through its REST API (v2).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from LoyaltyLion's API documentation, in the shape it documents. This source has **not been run against a real LoyaltyLion account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-loyaltylion-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → LoyaltyLion**, and fill in the form.

## Signing in

**Program API key**: in LoyaltyLion, **Manage → Settings → API keys → Create key**, with the `read_customers` scope. It is sent as a bearer token. (The older site token and secret over HTTP Basic are being retired, so this source does not use them.)

**Test source** lists one customer. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Program API key | required | Kept in Studio's keystore. A program API key with the read_customers scope: in LoyaltyLion, Manage → Settings → API keys → Create key. |
| Start date | none | Read customers changed, and activities and transactions made, on or after this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `customers` | `id` | `updated_at` | Customers, with their points, tier and referral details |
| `activities` | `id` | `created_at` | Activities that added or removed points, with the rule behind them |
| `transactions` | `id` | `created_at` | Point transactions: activities, adjustments, expiries and claimed rewards |

Each stream is read again from an hour before the last time seen (customers by updated time, activities and transactions by created time). An activity changing state later (pending to approved) is not seen by an incremental read; a full refresh picks it up.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
