# Inlet source: Statistics Denmark

Reads public data from [Statistics Denmark](https://www.dst.dk/en/Statistik/brug-statistikken/muligheder-i-statistikbanken/api)'s StatBank API into a warehouse: the subjects, the tables with when each was last updated, and every figure of the tables you choose, one row per combination of the table's variables.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Statistics Denmark's API documentation, in the shape it documents. This source has **not been run against a real Statistics Denmark account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-statbank-dk-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Statistics Denmark**, and fill in the form.

## Signing in

Nothing: the StatBank API is public and needs no key.

**Test source** asks for the main subjects.

## Settings

| Field | Default | Notes |
|---|---|---|
| Tables | none | Table ids, separated by commas, such as FOLK1A (population) or PRIS111 (consumer prices), to read every figure of. Each is read whole on each sync, so pick tables of a size you want. Empty leaves the figures stream out. |
| Language | `en` | The language of names and labels. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `subjects` | `id` |  | One row per subject: description, parent and level in the tree |
| `tables` | `id` | `updated` | One row per table: title, unit, first and latest period, variables and when it was updated |
| `figures` | `table_id`, `key` |  | One row per figure of a chosen table: the codes of its variables, the period and the value |

tables keeps only tables updated since the last sync. figures reads each chosen table whole on each sync (every value of every variable), so large tables take long; a figure shown as .. is stored with an empty value. Update times come without a time zone and are kept as if they were UTC.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
