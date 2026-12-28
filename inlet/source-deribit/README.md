# Inlet source: Deribit

Reads public market data from [Deribit](https://www.deribit.com/), a crypto futures and options exchange, into a warehouse: its currencies, the instruments of the currencies you name (futures, options or others, with tick size, contract size and expiry), their book summaries (prices, volume, open interest, funding) and daily candles of chosen instruments.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Deribit's API documentation, in the shape it documents. This source has **not been run against a real Deribit account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-deribit-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Deribit**, and fill in the form.

## Signing in

Nothing: these are Deribit's public methods, which need no API key. Deribit limits how often they can be called, and the core waits and tries again when it is told to slow down.

**Test source** reads the instruments of the first currency in the settings, so a misspelt currency shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Currencies | required | Deribit currency codes separated by commas, such as BTC, ETH or USDC. They pick the instruments and book summaries to read. |
| Instrument kind | `future` | The kind of instruments and book summaries to read; any reads every kind (options can be many thousands of rows). |
| Candle instruments | `BTC-PERPETUAL,ETH-PERPETUAL` | Instrument names separated by commas whose daily candles to read, such as BTC-PERPETUAL. Empty reads no candles. |
| Start date | none | The first day of candles to read. Empty starts on Jan 1 2024. |
| API address | `https://www.deribit.com` | Where to read from: the live exchange or Deribit's test exchange. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currencies` | `currency` |  | One row per currency: name, coin type, fee precision and withdrawal fees |
| `instruments` | `instrument_name` |  | One row per instrument of the chosen currencies and kind: currencies, settlement period, tick and contract size, commissions, strike, created and expiry time |
| `book_summaries` | `instrument_name` |  | One row per instrument of the chosen currencies and kind: last, mark, bid and ask price, 24-hour volume, open interest and funding |
| `candles_daily` | `instrument_name`, `time` | `time` | One row per chosen instrument and day: open, high, low, close, volume and cost |

Options can run to many thousands of instruments, so the kind defaults to futures. Each candle read asks for every day from the start (a day before the saved candle on later syncs) to now in one call.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
