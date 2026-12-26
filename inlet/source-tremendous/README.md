# Inlet source: Tremendous

Reads the orders, rewards (gift cards and payouts sent), campaigns, funding sources and team members of a [Tremendous](https://www.tremendous.com) organization into a warehouse, through its REST API (`https://www.tremendous.com/api/v2`, or the sandbox at `testflight.tremendous.com`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tremendous's API documentation, in the shape it documents. This source has **not been run against a real Tremendous account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tremendous-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tremendous**, and fill in the form.

## Signing in

1. **Environment**: production or sandbox; each has its own keys.
2. **API key**: in Tremendous, **Team settings → Developers → API keys → Add API key**. It is sent as a bearer token.

**Test source** reads the campaigns. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Environment | `production` | production for your real account (www.tremendous.com), sandbox for the test one (testflight.tremendous.com). Each has its own keys. |
| API key | required | Kept in Studio's keystore. In Tremendous, Team settings → Developers → API keys → Add API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `orders` | `id` |  | Orders with their payment totals |
| `rewards` | `id` |  | Rewards sent, with value, recipient and delivery status |
| `campaigns` | `id` |  |  |
| `funding_sources` | `id` |  | How orders are paid, with the balance in cents where Tremendous gives it; bank details stay out |
| `members` | `id` |  | People on the team |

Orders and rewards are read 100 at a time by offset. The API has no filter for what changed, so every stream is read whole on each sync, which also refreshes delivery status.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
