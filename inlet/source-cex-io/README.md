# Inlet source: CEX.IO

Reads public market data from [CEX.IO](https://cex.io/rest-api)'s API into a warehouse: the order limits of every currency pair, the tickers of the pairs of the quote currencies you choose, and the recent trades of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CEX.IO's API documentation, in the shape it documents. This source has **not been run against a real CEX.IO account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-cex-io-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CEX.IO**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the pair limits.

## Settings

| Field | Default | Notes |
|---|---|---|
| Quote currencies | required | Quote currencies, separated by commas, whose pairs the tickers stream reads. |
| Pairs | `BTC:USD,ETH:USD` | Pairs, separated by commas, such as BTC:USD, to read recent trades of. Empty leaves that stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `pair_limits` | `symbol1`, `symbol2` |  | One row per pair: the two currencies, lot size limits and price limits |
| `tickers` | `pair` |  | One row per pair of the chosen quote currencies: low, high and last price, volumes, bid, ask, change and the time |
| `trades` | `pair`, `tid` | `date` | One row per recent trade of a chosen pair: id, side, amount, price and time |

The API gives only the last trades of a pair (up to 1,000), so trades keeps the ones from the saved time on each sync, and syncs far apart on a busy pair leave a gap. Pairs are written with a colon, such as BTC:USD.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
