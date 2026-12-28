# Inlet source: OpenSky Network

Reads air traffic data from the [OpenSky Network](https://opensky-network.org/), a community network of ADS-B receivers, into a warehouse: a snapshot of every aircraft in view (or in a box you draw) with its position, altitude, speed and heading, and the flights that arrived at or left the airports you name.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the OpenSky Network's API documentation, in the shape it documents. This source has **not been run against a real the OpenSky Network account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-opensky-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OpenSky Network**, and fill in the form.

## Signing in

Positions need nothing, but anonymous users get fewer requests a day and only the latest snapshot. Arrivals and departures need an OpenSky API client: make one on your account page at opensky-network.org and give its id and secret; the source gets a token for it and renews it when it runs out.

**Test source** reads one snapshot of positions, and signs in first when a client is given, so a refused client shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| API client id | none | Optional for positions, needed for flights. Make an API client on your OpenSky account page. |
| Southern edge | none | Optional. Only aircraft north of this latitude, like 40.8. |
| Northern edge | none | Optional. Only aircraft south of this latitude. |
| Western edge | none | Optional. Only aircraft east of this longitude, like 20.4. |
| Eastern edge | none | Optional. Only aircraft west of this longitude. |
| API client secret | none | Kept in Studio's keystore. The secret of that API client. |
| Airports | none | ICAO airport codes separated by commas, such as EDDF or LWSK, for the arrivals and departures streams. |
| Start date | none | The first day of flights to read. Empty starts two days ago. OpenSky adds the flights of a day in a nightly batch. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `states` | `icao24`, `time` | `time` | One row per aircraft and snapshot: ICAO 24-bit address, callsign, country of registration, position time, last contact, longitude, latitude, barometric and GPS altitude, on the ground, speed, heading, climb rate, squawk, position source and aircraft category |
| `arrivals` | `airport`, `icao24`, `first_seen` | `last_seen` | One row per flight that arrived at an airport in the settings: aircraft, callsign, first and last seen, the airport it probably left from and arrived at, the distances to them and how many airports were candidates |
| `departures` | `airport`, `icao24`, `first_seen` | `last_seen` | One row per flight that left an airport in the settings, with the same columns as arrivals |

Each sync of states adds one snapshot, so syncing every few minutes builds a track history. OpenSky works out flights in a nightly batch, so arrivals and departures of today show up tomorrow; they are read one day at a time, and a day with no flight is skipped. OpenSky's REST API is for research and non-commercial use; read its terms before using the data in a product.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
