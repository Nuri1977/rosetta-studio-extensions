# Inlet source: SumUp

Reads the card and online transactions, payouts, card readers and online checkouts of a [SumUp](https://www.sumup.com) merchant account into a warehouse, through its REST API (`https://api.sumup.com`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SumUp's API documentation, in the shape it documents. This source has **not been run against a real SumUp account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sumup-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SumUp**, and fill in the form.

## Signing in

1. **API key**: in the SumUp dashboard, **Settings → For developers → Toolkit → API keys → Create**. It starts with `sup_sk_` and is sent as a bearer token.
2. **Merchant code**: shown in the dashboard under your profile.

**Test source** reads your merchant profile. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In the SumUp dashboard, Settings → For developers → Toolkit → API keys → Create. It starts with sup_sk_. |
| Merchant code | required | Your merchant code, shown in the dashboard under your profile (such as MH4H92C7). |
| Start date | none | Read transactions and payouts from this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `transactions` | `id` | `timestamp` | Transaction history, oldest first, read by time (`oldest_time`) |
| `payouts` | `id` |  | Payouts and their fees from the start date to today |
| `readers` | `id` |  | Paired card readers |
| `checkouts` | `id` |  | Online checkouts made through the API, with their transactions as JSON |

Transactions are read again from an hour before the newest one saved, 100 a page, each page after the last transaction of the one before. Payouts are read whole from the start date on each sync, and readers and checkouts whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
