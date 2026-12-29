# Inlet source: Postcodes.io

Reads [Postcodes.io](https://postcodes.io/docs) into a warehouse: the location, administrative areas and ONS codes of the UK postcodes you choose, the areas of outward codes, and the postcodes nearest to each chosen one.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Postcodes.io's API documentation, in the shape it documents. This source has **not been run against a real Postcodes.io account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-postcodes-io-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Postcodes.io**, and fill in the form.

## Signing in

Nothing: the API is open and needs no key. Its data comes from the Office for National Statistics and Ordnance Survey under the Open Government Licence; say where it came from when you use it.

**Test source** looks up the first postcode.

## Settings

| Field | Default | Notes |
|---|---|---|
| Postcodes | required | UK postcodes, separated by commas (100 at most), such as SW1A 2AA, EC1A 1BB. |
| Outward codes | none | Outward codes, the first half of a postcode, separated by commas, such as SW1A, M1. Empty leaves the outcodes stream out. |
| Read nearest postcodes | `true` | Also read the postcodes nearest to each of the chosen postcodes. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `postcodes` | `postcode` |  | One row per chosen postcode found: location, eastings and northings, region, district, ward, constituency and ONS codes |
| `outcodes` | `outcode` |  | One row per chosen outward code: location and the districts, wards, parishes and countries it spans |
| `nearest_postcodes` | `near`, `postcode` |  | The postcodes nearest to each chosen postcode, with their distance in metres |

Postcodes are asked for without spaces and in capitals; a postcode the service does not know is left out of postcodes. nearest_postcodes asks only for the postcodes found.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
