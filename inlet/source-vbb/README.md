# Inlet source: VBB (Berlin-Brandenburg transit)

Reads Berlin and Brandenburg public transport (Verkehrsverbund Berlin-Brandenburg) into a warehouse through the open [vbb-rest](https://v6.vbb.transport.rest/) API: the stops you choose, and their departures and arrivals for the minutes ahead, with expected and planned times, delays, platforms, lines and cancellations.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from VBB's API documentation, in the shape it documents. This source has **not been run against a real VBB account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-vbb-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → VBB (Berlin-Brandenburg transit)**, and fill in the form.

## Signing in

Nothing: vbb-rest is a free, open API run by the community over VBB's data, and needs no key. It allows about 100 requests a minute; keep the list of stops short.

**Test source** looks up the first stop.

## Settings

| Field | Default | Notes |
|---|---|---|
| Stops | required | VBB stop ids, separated by commas, such as 900100003 (S+U Alexanderplatz) or 900003201 (S+U Berlin Hauptbahnhof). |
| Minutes ahead | `60` | How many minutes of departures and arrivals to read, from now. |
| API address | `https://v6.vbb.transport.rest` | The vbb-rest server to ask; change it only if you run your own. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `stops` | `id` |  | One row per chosen stop: name, location and the kinds of transport that call there |
| `departures` | `station_id`, `trip_id`, `stop_id` |  | One row per trip leaving a chosen stop in the minutes ahead: expected and planned time, delay, platform, direction, line and remarks |
| `arrivals` | `station_id`, `trip_id`, `stop_id` |  | One row per trip reaching a chosen stop in the minutes ahead: expected and planned time, delay, platform, where it comes from, line and remarks |

departures and arrivals are boards of the coming minutes, read again at each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
