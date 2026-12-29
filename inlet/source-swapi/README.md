# Inlet source: SWAPI

Reads [SWAPI](https://swapi.dev/documentation), the free Star Wars API, into a warehouse: films, people, planets, species, starships and vehicles. It is a small, open data set, handy for trying out Inlet, dbt models and joins.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SWAPI's API documentation, in the shape it documents. This source has **not been run against a real SWAPI account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-swapi-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SWAPI**, and fill in the form.

## Signing in

Nothing: the API is free and needs no key.

**Test source** asks for the list of films.

## Settings

| Field | Default | Notes |
|---|---|---|
| API address | `https://swapi.dev/api` | The SWAPI server to read. Mirrors that answer the same way, such as https://swapi.py4e.com/api, work too. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `films` | `id` |  | One row per film: title, episode, director, producer, release date and the addresses of what is in it |
| `people` | `id` |  | One row per person: name, height, mass, colours, birth year, gender, homeworld and the addresses of their films and craft |
| `planets` | `id` |  | One row per planet: climate, terrain, size, population and the addresses of its residents and films |
| `species` | `id` |  | One row per species: classification, language, average height and lifespan |
| `starships` | `id` |  | One row per starship: model, maker, cost, size, crew, hyperdrive rating and class |
| `vehicles` | `id` |  | One row per vehicle: model, maker, cost, size, crew and class |

Each row's id is the number at the end of its address, and the lists of linked things are kept as JSON lists of addresses; take the id from each address to join the tables. Sizes and counts are kept as text, as SWAPI gives them (it writes unknown where it has no figure). Every sync reads everything again.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
