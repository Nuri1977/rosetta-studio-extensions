# Inlet source: Rewardful

Reads the affiliates, referrals and commissions of a [Rewardful](https://www.rewardful.com) affiliate program into a warehouse, through the Rewardful REST API (`https://api.getrewardful.com/v1`), with an API secret.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Rewardful's API documentation, in the shape it documents. This source has **not been run against a real Rewardful account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rewardful-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Rewardful**, and fill in the form.

## Signing in

1. **API secret**: in Rewardful, **Company settings → API keys**, copy the API Secret. It is sent as the user name of HTTP basic auth, with an empty password.

**Test source** lists one affiliate (`GET /v1/affiliates`). The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API secret | required | Kept in Studio's keystore. In Rewardful, Company settings → API keys: copy the API Secret. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `affiliates` | `id` |  | Every affiliate, with its campaign, links and visitor, lead and conversion counts |
| `referrals` | `id` |  | Every referral, with its affiliate, link, customer and conversion state |
| `commissions` | `id` |  | Every commission, in cents, with its state and the sale behind it |

Pages come 100 records at a time, until the answer has no `next_page`. Every stream is read whole on each sync. The API allows about 45 requests every 30 seconds; answers 429 are retried.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
