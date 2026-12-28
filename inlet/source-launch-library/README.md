# Inlet source: Launch Library 2

Reads spaceflight data from [The Space Devs](https://thespacedevs.com/)' Launch Library 2 API into a warehouse: every rocket launch (status, time and window, provider, rocket, mission and orbit, pad and country), the agencies that launch, astronauts and launch pads.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from The Space Devs's API documentation, in the shape it documents. This source has **not been run against a real The Space Devs account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-launch-library-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Launch Library 2**, and fill in the form.

## Signing in

Nothing is needed, but without a token the API answers only 15 requests an hour, so a first sync of every launch takes many hours; the core waits when told to slow down. A token from a Space Devs Patreon tier is sent as Token <token> in the authorization header. To try the source out, set the server to https://lldev.thespacedevs.com, which has no limit and older data.

**Test source** asks for one launch, so a refused token shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | none | Kept in Studio's keystore. Optional. A token from a Space Devs Patreon tier lifts the limit of 15 requests an hour. |
| Start date | none | Launches changed on or after this day. Empty reads every launch since 1957. |
| Server | `https://ll.thespacedevs.com` | Use https://lldev.thespacedevs.com to try it out: same answers, no limit, older data. |
| API version | `2.2.0` | The version in the address, such as 2.2.0. The columns follow 2.2.0. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `launches` | `id` | `last_updated` | One row per launch: name, status, last change, launch time and window, probability, hold and fail reasons, provider, rocket, mission and its orbit, pad, location and country, webcast and image |
| `agencies` | `id` |  | One row per agency: name, abbreviation, type, country, founding year, administrator, description and launch counts |
| `astronauts` | `id` |  | One row per astronaut: status, type, agency, nationality, birth and death days, in space now, time in space, flight, landing and spacewalk counts, first and last flight |
| `pads` | `id` |  | One row per launch pad: location, country, latitude and longitude, and launch counts |

The columns follow API version 2.2.0; a later version may name some fields differently. Each sync reads launches changed since the saved time, oldest first, so a long first sync can stop and go on.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
