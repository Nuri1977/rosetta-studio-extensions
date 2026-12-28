# Inlet source: Police UK

Reads the street-level crimes (category, place, month and latest outcome) and the stop and searches of an area of England, Wales or Northern Ireland, for each published month you pick, and the list of police forces, into a warehouse, through the [data.police.uk API](https://data.police.uk/docs/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from data.police.uk's API documentation, in the shape it documents. This source has **not been run against a real data.police.uk account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-police-uk-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Police UK**, and fill in the form.

## Signing in

data.police.uk needs no account or key. Set **Area** to a point as latitude,longitude, which reads crimes within a mile of it, or to a shape of three or more points joined by colons.

**Test source** reads the latest published month.

## Settings

| Field | Default | Notes |
|---|---|---|
| Area | required | A point as latitude,longitude (crimes within a mile of it), like 52.629729,-1.131592, or a shape as points joined by colons, like 52.268,0.543:52.794,0.238:52.130,0.478. |
| From month | none | Read every published month from this one on (YYYY-MM). Empty reads the last four months that are published. |
| Stop and searches | `true` | Also read the stop and searches of the area. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `available_months` | `date` |  | Each month that has data, newest first, and the forces with stop and search data for it |
| `street_crimes` | `id` |  | Each crime in the area in each month read: category, place (street, latitude and longitude, which are moved to a nearby point to keep victims anonymous), context and the latest outcome |
| `stop_and_searches` | `stop_key` |  | Each stop and search in the area in each month read: time, type, place, gender, age range, ethnicity, the law used, what was searched for and the outcome |
| `forces` | `id` |  | Every police force: its id and name |

Each sync reads every published month from **From month** on whole, as outcomes are added later. Data is published about two months after the month ends. A stop and search has no id of its own, so its key joins its time, place and details. The API refuses an area with more than 10,000 crimes in a month: make the area smaller then.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
