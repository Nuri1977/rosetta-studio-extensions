# Inlet source: PokeAPI

Reads Pokémon data from [PokeAPI](https://pokeapi.co/), a free and open API, into a warehouse: every Pokémon with its height, weight, base stats, types and abilities, plus the lists of types and abilities. It makes a good small dataset for trying out Inlet and dbt models.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from PokeAPI's API documentation, in the shape it documents. This source has **not been run against a real PokeAPI account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pokeapi-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → PokeAPI**, and fill in the form.

## Signing in

Nothing: PokeAPI is free and needs no key. It asks that you keep calls reasonable, and the core waits and tries again when it is told to slow down. The details stream makes one call per Pokémon, so switch it off for a quick read of the lists.

**Test source** reads the first entry of the Pokémon list.

## Settings

| Field | Default | Notes |
|---|---|---|
| Read Pokémon details | `true` | Read each Pokémon's height, weight, stats, types and abilities (one call per Pokémon, about 1,300 calls). Off reads only the lists. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `pokemon` | `id` |  | One row per Pokémon: ID, name and address |
| `pokemon_details` | `id` |  | One row per Pokémon: base experience, height, weight, species, type and ability names, base stats and front sprite |
| `types` | `id` |  | One row per type: ID, name and address |
| `abilities` | `id` |  | One row per ability: ID, name and address |

PokeAPI's data changes rarely, so every stream is a full refresh. Heights are in decimetres and weights in hectograms, as the API gives them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
