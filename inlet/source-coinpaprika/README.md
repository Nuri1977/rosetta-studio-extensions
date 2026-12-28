# Inlet source: CoinPaprika

Reads the crypto coins that [CoinPaprika](https://coinpaprika.com/) tracks, their latest prices, volumes and market caps in US dollars, the whole market's totals and the daily price candles of the coins you pick into a warehouse, through the [CoinPaprika API](https://api.coinpaprika.com/) v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CoinPaprika's API documentation, in the shape it documents. This source has **not been run against a real CoinPaprika account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coinpaprika-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CoinPaprika**, and fill in the form.

## Signing in

The free CoinPaprika API needs no account or key. With a paid plan, fill in its **API key**, and the source reads from api-pro.coinpaprika.com instead.

**Test source** reads the global market.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | none | Kept in Studio's keystore. A CoinPaprika API key for a paid plan; it uses api-pro.coinpaprika.com. Empty uses the free API. |
| Coins for candles | `btc-bitcoin,eth-ethereum` | CoinPaprika coin ids to read daily candles for, separated by commas, like btc-bitcoin,eth-ethereum (the id is the last part of the coin page address). |
| Start date | none | Read daily candles from this day on (YYYY-MM-DD). Empty reads the last 360 days; the free plan only keeps about a year. |
| Days read again | `2` | Each sync reads this many days before the last candle again, as the last day changes until it closes. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `coins` | `id` |  | Every coin and token CoinPaprika lists, with its rank and type |
| `tickers` | `id` |  | The latest price, 24-hour volume, market cap and changes of every coin, in US dollars |
| `global_market` | `last_updated` |  | The whole market's cap, volume and Bitcoin's share, as of the last sync |
| `coin_ohlcv_daily` | `coin_id`, `time_open` | `time_open` | One row per chosen coin and day: open, high, low, close, volume and market cap in US dollars |

`coin_ohlcv_daily` reads up to 366 days a request for each coin. The free plan keeps about a year of candles and allows a limited number of calls a month, so `tickers` (every coin, a few megabytes) is the largest read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
