# Inlet source: Transport for London

Reads open data from [Transport for London](https://tfl.gov.uk/info-for/open-data-users/) into a warehouse: the lines of the modes you name (tube, bus, DLR, Overground, Elizabeth line and others), their current service status with the reason for any delay or closure, and every Santander Cycles docking station with its bikes, e-bikes and free docks.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Transport for London's API documentation, in the shape it documents. This source has **not been run against a real Transport for London account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tfl-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Transport for London**, and fill in the form.

## Signing in

An app key is optional. Without one, TfL lets you make a small number of calls a minute; for more, register on the TfL API portal (api-portal.tfl.gov.uk) and put your primary key in **App key**. The core waits and tries again when it is told to slow down.

**Test source** reads the lines of the modes in the settings, so a misspelt mode or a refused key shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Modes | required | TfL transport modes separated by commas, such as tube, bus, dlr, overground, elizabeth-line, tram or river-bus. They pick the lines and statuses to read. |
| App key | none | Kept in Studio's keystore. A primary key from the TfL API portal (api-portal.tfl.gov.uk), for higher rate limits. Empty reads without a key, at TfL's lower anonymous limit. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `lines` | `id` |  | One row per line of the chosen modes: name, mode, service types, created and changed |
| `line_statuses` | `line_id`, `position` |  | One row per line and status: severity, description, reason, when it applies and any disruption, with when it was read |
| `bike_points` | `id` |  | One row per docking station: name, terminal, position, installed and locked, bikes, standard and e-bikes, free docks and docks, with when it was read |

Statuses and bike counts change by the minute, so these are snapshots of when the sync ran; for a history, sync often and keep the read time. Every stream is a full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
