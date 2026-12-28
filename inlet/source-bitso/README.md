# Inlet source: Bitso

Reads every order book on the crypto exchange [Bitso](https://bitso.com/) with its limits and fees, the current tickers of the books you pick and their public trades, into a warehouse, through the public [Bitso API](https://docs.bitso.com/bitso-api/docs/general).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bitso's API documentation, in the shape it documents. This source has **not been run against a real Bitso account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bitso-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bitso**, and fill in the form.

## Signing in

The market data is public, so this source needs no account or key. List the **Books** to read, base first, like btc_mxn,eth_mxn.

**Test source** reads the ticker of the first book.

## Settings

| Field | Default | Notes |
|---|---|---|
| Books | required | Bitso order books separated by commas, base first, like btc_mxn, eth_mxn or usd_mxn. They pick the tickers and trades to read; the book list always has every book. |
| Start date | none | The first day of trades to read. Bitso keeps only recent public trades, so an older day reads as far back as it has. Empty starts 7 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `books` | `book` |  | Every order book on Bitso: its limits on amount, price and value, tick size and fees |
| `tickers` | `book` |  | The current ticker of each book you pick: last price, high, low, VWAP, volume, best ask and bid and 24-hour change |
| `trades` | `tid` | `created_at` | Public trades of each book: trade id, time, price, amount and the maker's side |

Books and tickers are read whole on each sync. Trades come newest first, 100 a request, and the read stops at the start date or at the last saved trade. Bitso keeps only recent public trades, so sync often to keep a full history.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
