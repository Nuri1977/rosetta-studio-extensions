# Inlet source: National Weather Service

Reads public weather data for the United States from the [National Weather Service API](https://www.weather.gov/documentation/services-web-api) into a warehouse: weather alerts (watches, warnings and advisories) with their area, times, severity and text, the weather stations of a state with their place and elevation, and the observations of the stations you choose (temperature, wind, pressure, humidity and more).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the National Weather Service's API documentation, in the shape it documents. This source has **not been run against a real the National Weather Service account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-national-weather-service-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → National Weather Service**, and fill in the form.

## Signing in

No key is needed. The National Weather Service asks every client to send a User-Agent that names the app and a way to reach its owner, so the form asks for one.

**Test source** asks for the number of active alerts.

## Settings

| Field | Default | Notes |
|---|---|---|
| User agent | required | Sent with every request, as the National Weather Service asks: a name for your app and a way to reach you, such as (my-warehouse, you@example.com). |
| State or area | none | Optional. A two-letter state or marine area code, such as NY, for alerts and stations. Empty reads alerts for every area and leaves the stations stream out. |
| Stations | none | Station ids, separated by commas, such as KNYC or KJFK, to read observations of. Empty leaves the observations stream out. |
| Start date | none | The first day of alerts and observations to read. Empty starts 3 days ago. The API keeps observations for about a week. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `alerts` | `id` | `sent` | One row per alert: id, area, sent, effective, onset, expiry and end times, status, message type, category, severity, certainty, urgency, event, sender, headline, description, instruction, zones and shape |
| `stations` | `station_id` |  | One row per station of the state: id, name, time zone, elevation in metres, county and zones, latitude and longitude (only when a state is set) |
| `observations` | `station_id`, `observed_at` | `observed_at` | One row per station and observation time: text description, temperature, dewpoint, wind, pressure, visibility, humidity, precipitation, heat index and wind chill (only for the stations you list) |

alerts and observations ask from the saved time on and follow the API's next-page links. The API keeps observations for about a week, so a longer gap between syncs loses readings. Values are in the units the API sends, which are metric (degrees Celsius, km/h, pascals, metres).

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
