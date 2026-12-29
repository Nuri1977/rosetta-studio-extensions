# Inlet source: NASA Exoplanet Archive

Reads the [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/docs/TAP/usingTAP.html), run by Caltech/IPAC, into a warehouse: every confirmed exoplanet with its orbit, size, mass and host star (the Planetary Systems Composite Parameters table), optionally every published solution for each planet (the Planetary Systems table), and the host stars by reference.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NASA Exoplanet Archive's API documentation, in the shape it documents. This source has **not been run against a real NASA Exoplanet Archive account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nasa-exoplanet-archive-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NASA Exoplanet Archive**, and fill in the form.

## Signing in

Nothing: the TAP service is open and needs no key. Say where the data came from when you use it, as the archive asks.

**Test source** counts the confirmed planets.

## Settings

| Field | Default | Notes |
|---|---|---|
| Start date | none | Read only rows changed on or after this day at the first sync. Empty reads every row. |
| Read every published solution | `false` | Also read the Planetary Systems table, one row per planet and published solution (about ten times as many rows as planets). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `planets` | `pl_name` | `rowupdate` | One row per confirmed planet: host, discovery, orbit, radius, mass, temperature, star, distance and position |
| `planetary_solutions` | `pl_name`, `pl_refname` | `rowupdate` | One row per planet and published solution: reference, whether it is the default one, orbit, radius and mass |
| `stellar_hosts` | `hostname`, `st_refname` | `rowupdate` | One row per host star and reference: names, spectral type, temperature, radius, mass, metallicity, age and distance |

Each sync asks for the rows changed on or after the saved day, so the last day is read again. The answers are whole tables (the service does not page), which can take a minute; the planetary_solutions stream is off by default as it is the largest.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
