# Inlet source: DefiLlama

Reads DeFi data from [DefiLlama](https://defillama.com/): every protocol with its total value locked (TVL) by chain and its changes, every chain's TVL, the daily TVL history of the chains you pick, stablecoins with their circulating supply, and yield pools with their APY, into a warehouse, through the free [DefiLlama API](https://api-docs.defillama.com/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from DefiLlama's API documentation, in the shape it documents. This source has **not been run against a real DefiLlama account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-defillama-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → DefiLlama**, and fill in the form.

## Signing in

The free DefiLlama API needs no account or key. List the **Chains for TVL history** (like Ethereum,Solana), and switch off **Read yield pools** if you don't need the more than 10,000 pools.

**Test source** reads the list of chains.

## Settings

| Field | Default | Notes |
|---|---|---|
| Chains for TVL history | `Ethereum,Solana` | Chain names separated by commas, as DefiLlama writes them, like Ethereum, Solana, Arbitrum or BSC. Empty reads no chain history. |
| Read yield pools | `true` | Read every yield pool (more than 10,000 rows on each sync). Switch it off to skip them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `protocols` | `id` |  | Every protocol: name, category, chains, links, listing date, TVL and its 1-hour, 1-day and 7-day change, market cap and TVL by chain |
| `chains` | `name` |  | Every chain: name, chain ID, token symbol and TVL |
| `chain_tvl_history` | `chain`, `date` |  | The daily TVL of each chain you pick, over its whole history |
| `stablecoins` | `id` |  | Every stablecoin: peg type and mechanism, price and circulating supply in USD now, a day, a week and a month ago |
| `yield_pools` | `pool` |  | Every yield pool: chain, project, symbol, TVL, base and reward APY, their changes, stablecoin and impermanent loss risk |

Every stream is read whole on each sync (DefiLlama answers each with one list). Protocols, stablecoins and pools come from three DefiLlama hosts: api.llama.fi, stablecoins.llama.fi and yields.llama.fi.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
