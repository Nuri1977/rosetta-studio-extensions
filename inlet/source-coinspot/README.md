# Inlet source: CoinSpot

Reads public market data from [CoinSpot](https://www.coinspot.com.au/v2/api)'s API v2 into a warehouse: the latest bid, ask and last price of every coin in Australian dollars, and the recent completed orders of the coins you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CoinSpot's API documentation, in the shape it documents. This source has **not been run against a real CoinSpot account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coinspot-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CoinSpot**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the latest prices.

## Settings

| Field | Default | Notes |
|---|---|---|
| Coins | `BTC,ETH` | Coins, separated by commas, such as BTC or ETH, to read recent completed orders of (in Australian dollars). Empty leaves that stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `prices` | `coin` |  | One row per coin: bid, ask and last price in Australian dollars |
| `completed_orders` | `coin`, `side`, `sold_date`, `rate`, `amount` | `sold_date` | One row per recent completed order of a chosen coin: side, market, amount, rate, total and time |

The API gives no order id, so completed_orders uses the coin, side, time, rate and amount as its key; it keeps the orders from the saved time on each sync. Small hooks turn the prices and the buy and sell lists into rows.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
