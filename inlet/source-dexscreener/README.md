# Inlet source: DEX Screener

Reads [DEX Screener](https://docs.dexscreener.com)'s public API into a warehouse: the latest token profiles and boosts, the most boosted tokens, and the decentralized exchange pairs that your searches find, with price, trades, volume, liquidity and market value.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from DEX Screener's API documentation, in the shape it documents. This source has **not been run against a real DEX Screener account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-dexscreener-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → DEX Screener**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the latest token profiles.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pair searches | `SOL/USDC,WETH/USDC` | Searches, separated by commas, such as SOL/USDC, a token symbol or a token address, whose pairs to read. Empty leaves pairs out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `token_profiles` | `chain_id`, `token_address` |  | One row per token with a new profile: chain, address, description, icon and links |
| `token_boosts` | `chain_id`, `token_address` |  | One row per recently boosted token: chain, address, links and boost amounts |
| `top_token_boosts` | `chain_id`, `token_address` |  | One row per token with the most active boosts: chain, address, links and boost amounts |
| `pairs` | `chain_id`, `pair_address` |  | One row per pair that a search finds: chain, DEX, tokens, price, buys and sells, volume, price change, liquidity, fully diluted value, market cap and creation time |

Every stream is read whole each sync, as DEX Screener shows it at that moment; a search gives up to 30 pairs, and a pair found by two searches is kept once. The API allows 60 profile and boost requests and 300 pair requests a minute.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
