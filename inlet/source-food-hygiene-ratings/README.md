# Inlet source: FSA Food Hygiene Ratings

Reads the [Food Standards Agency](https://api.ratings.food.gov.uk/help)'s food hygiene rating API (version 2) into a warehouse: local authorities, regions, business types and rating values, and the rated food businesses of the local authorities you choose, with their rating, scores, address and location.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Food Standards Agency's API documentation, in the shape it documents. This source has **not been run against a real Food Standards Agency account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-food-hygiene-ratings-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → FSA Food Hygiene Ratings**, and fill in the form.

## Signing in

Nothing: the open data API needs no key. It is published under the Open Government Licence; say where the data came from when you use it.

**Test source** asks for the list of local authorities.

## Settings

| Field | Default | Notes |
|---|---|---|
| Local authorities | none | Local authority ids, separated by commas, such as 197, to read the establishments of (the authorities stream lists the ids). Empty leaves the establishments stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `authorities` | `local_authority_id` |  | One row per local authority: name, region, web and scheme pages, scheme type, establishment count and last published date |
| `regions` | `id` |  | One row per region: name and code |
| `business_types` | `business_type_id` |  | One row per business type: id and name |
| `ratings` | `rating_id` |  | One row per rating value: name, key and scheme |
| `establishments` | `fhrs_id` |  | One row per rated establishment of the chosen authorities: business name and type, address, rating, rating day, scores and location |

establishments reads 1,000 a page and the whole list of each authority every sync, since the API has no filter for changes; keep the list of authorities short. Times of the authorities come without a time zone and are kept as if UTC.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
