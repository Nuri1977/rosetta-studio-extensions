# Inlet source: HitBTC

Reads public market data from [HitBTC](https://api.hitbtc.com/)'s API v3 into a warehouse: the currencies with their networks, the symbols with their fees and increments, the tickers of every symbol, and the trades of the symbols you choose from a start date.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from HitBTC's API documentation, in the shape it documents. This source has **not been run against a real HitBTC account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-hitbtc-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → HitBTC**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the BTCUSDT ticker.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `BTCUSDT,ETHUSDT` | Symbols, separated by commas, such as BTCUSDT, to read trades of. Empty leaves that stream out. |
| Start date | none | The first day of trades to read. Empty starts one day ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currencies` | `currency` |  | One row per currency: name, whether it is crypto or delisted, deposit, withdrawal and transfer switches, precision and networks |
| `symbols` | `symbol` |  | One row per symbol: type, currencies, status, increments, fee rates, fee currency and margin settings |
| `tickers` | `symbol` |  | One row per symbol: ask, bid, last, low, high and open prices, volumes and the time |
| `trades` | `symbol`, `id` | `timestamp` | One row per trade of a chosen symbol: id, price, amount, side and time |

trades asks for trades oldest first from the saved time on, 1,000 at a time, and reads the next page until a short one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
