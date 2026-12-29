# Inlet source: AscendEX

Reads [AscendEX](https://ascendex.github.io/ascendex-pro-api/)'s public API into a warehouse: its cash products and assets, and the tickers, recent trades and daily bars of the symbols you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from AscendEX's API documentation, in the shape it documents. This source has **not been run against a real AscendEX account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ascendex-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → AscendEX**, and fill in the form.

## Signing in

Nothing: the public market data needs no key.

**Test source** asks for the list of cash products.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `BTC/USDT,ETH/USDT` | Symbols, separated by commas, such as BTC/USDT or ETH/USDT, to read tickers, trades and bars of. Empty leaves those streams out. |
| Start date | none | The first day of daily bars to read. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `symbol` |  | One row per cash product: limits, tick and lot size, scales, commission and status |
| `assets` | `asset_code` |  | One row per asset: name, scales, and the chains it moves on (kept whole) |
| `tickers` | `symbol`, `read_at` |  | One row per chosen symbol each time the sync reads it: open, close, high, low, volume and best ask and bid |
| `trades` | `symbol`, `seqnum` | `ts` | One row per recent trade of the chosen symbols: price, quantity, maker side and time |
| `bars` | `symbol`, `ts` | `ts` | One row per symbol and day: open, high, low, close and volume |

trades reads the latest 100 trades AscendEX lists for each symbol and keeps those from the saved time on, so run it often to miss none. bars asks for up to 500 days from the saved day. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
