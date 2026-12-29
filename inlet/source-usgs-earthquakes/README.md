# Inlet source: USGS Earthquakes

Reads earthquakes with their magnitude, place, depth, felt reports and alerts from the [U.S. Geological Survey](https://earthquake.usgs.gov/) earthquake catalog, and the month's significant earthquakes and the week's tsunami-flagged ones from its summary feeds, into a warehouse, through its public API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from USGS's API documentation, in the shape it documents. This source has **not been run against a real USGS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-usgs-earthquakes-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → USGS Earthquakes**, and fill in the form.

## Signing in

The USGS earthquake API needs no account or key. Choose the **Smallest magnitude** and, if you like, an **Area** box; the whole world at 2.5 and up is a few hundred earthquakes a day.

**Test source** reads the catalog's version.

## Settings

| Field | Default | Notes |
|---|---|---|
| Smallest magnitude | `2.5` | Read only earthquakes of at least this magnitude. Small ones are many; 2.5 keeps it to a few hundred a day worldwide. |
| Area | none | Optional box to read, as south,west,north,east in degrees, like 40.8,20.4,42.4,23.1. Empty reads the whole world. |
| Start date | none | Read earthquakes from this day on (YYYY-MM-DD). Empty reads the last 30 days. |
| Days read again | `3` | Earthquake details are revised for days after they happen, so each sync reads this many days again. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `earthquakes` | `id` | `time` | Earthquakes from the catalog at or above the smallest magnitude, in the area, one day at a time |
| `significant_earthquakes` | `id` |  | Significant earthquakes of the last 30 days, worldwide |
| `tsunami_alerts` | `id` |  | Earthquakes of magnitude 4.5 and up in the last 7 days that carry the tsunami flag, worldwide |

`earthquakes` reads one request a day and, on each sync, reads the last few days again (Days read again), because magnitudes and places are revised after an earthquake. The tsunami flag only says a tsunami message may exist; check the tsunami warning centers for real warnings.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
