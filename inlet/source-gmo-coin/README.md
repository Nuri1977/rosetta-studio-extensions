# Inlet source: GMO Coin

Reads public market data from [GMO Coin](https://api.coin.z.com/docs/en/)'s API into a warehouse: the symbols with their order sizes, tick size and fees, the tickers, and the trades of the symbols you choose from a start date.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from GMO Coin's API documentation, in the shape it documents. This source has **not been run against a real GMO Coin account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gmo-coin-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GMO Coin**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the exchange status.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `BTC,ETH` | Symbols, separated by commas, such as BTC, ETH or BTC_JPY, to read trades of. Empty leaves that stream out. |
| Start date | none | The first day of trades to read. Empty starts one day ago; the API pages back from the newest trade, so an early day takes many requests. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per symbol: smallest and largest order, size step, tick size, and taker and maker fees |
| `tickers` | `symbol` |  | One row per symbol: ask, bid, high, low, last, volume and the time |
| `trades` | `symbol`, `timestamp`, `price`, `size`, `side` | `timestamp` | One row per trade of a chosen symbol: time, price, size and side |

The API gives trades newest first, 100 a page; trades reads page after page until it reaches the saved time. It gives no trade id, so the key is the symbol, time, price, size and side. Symbols such as BTC are spot; BTC_JPY is leverage.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
