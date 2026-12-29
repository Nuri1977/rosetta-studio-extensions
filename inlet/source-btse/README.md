# Inlet source: BTSE

Reads public spot market data from [BTSE](https://btsecom.github.io/docs/spotV3_2/en/)'s API v3.2 into a warehouse: the summary of every market (prices, volumes and order limits) and the trades of the markets you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BTSE's API documentation, in the shape it documents. This source has **not been run against a real BTSE account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-btse-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BTSE**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the server time.

## Settings

| Field | Default | Notes |
|---|---|---|
| Markets | `BTC-USD,ETH-USD` | Markets, separated by commas, such as BTC-USD, to read trades of. Empty leaves that stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `markets` | `symbol` |  | One row per market: currencies, whether it is active, last, ask and bid prices, change, volume, 24-hour high and low, and order size and price limits |
| `trades` | `symbol`, `serial_id` | `timestamp` | One row per trade of a chosen market: id, price, size, side and time |

trades asks for up to 500 trades of each market from the saved time on, so a busy market synced far apart leaves a gap.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
