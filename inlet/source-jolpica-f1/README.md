# Inlet source: Jolpica F1

Reads Formula One seasons, circuits, drivers, constructors, and the races and race results of the seasons you pick from the [Jolpica F1 API](https://github.com/jolpica/jolpica-f1), the community-run successor of the Ergast API, into a warehouse.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Jolpica F1's API documentation, in the shape it documents. This source has **not been run against a real Jolpica F1 account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-jolpica-f1-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Jolpica F1**, and fill in the form.

## Signing in

The Jolpica F1 API is open and needs no account or key. **From season** says which seasons' races and results to read; seasons, circuits, drivers and constructors are always read whole.

**Test source** reads the number of seasons.

## Settings

| Field | Default | Notes |
|---|---|---|
| From season | `2020` | Read races and results from this season on (the data starts in 1950). Every sync reads these seasons again, so an early season means many requests. |
| API address | none | For a mirror of the API, its address up to /ergast/f1. Empty uses api.jolpi.ca. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `seasons` | `season` |  | Every Formula One season since 1950 |
| `circuits` | `circuit_id` |  | Every circuit, with its town, country and position |
| `drivers` | `driver_id` |  | Every driver, with their code, number, birth date and nationality |
| `constructors` | `constructor_id` |  | Every team |
| `races` | `season`, `round` |  | Each race of the seasons picked, with its circuit and dates |
| `race_results` | `season`, `round`, `driver_id` |  | Each driver's result in each race: finishing position, points, grid, laps, status, time and fastest lap rank |

Every stream is read whole on each sync, 100 records a request. Jolpica allows about 4 requests a second and 500 an hour without a key, so a season's results take about 5 requests; reading many seasons can take a while.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
