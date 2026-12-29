# Inlet source: NREL Developer Network

Reads the [NREL Developer Network](https://developer.nrel.gov/docs/) APIs into a warehouse: the Alternative Fuels Data Center's fuel stations (such as EV chargers) for the states and fuel types you choose, and for chosen places the average utility electricity rates and the monthly solar resource averages.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NREL's API documentation, in the shape it documents. This source has **not been run against a real NREL account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nrel-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NREL Developer Network**, and fill in the form.

## Signing in

Make a free API key at developer.nrel.gov/signup and paste it into **API key**; it is sent as the api_key query parameter. The key has an hourly request limit.

**Test source** asks when the fuel station data was last updated.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your key from developer.nrel.gov/signup (free). |
| State | none | Two-letter US state codes, separated by commas, such as CO,CA, to read the fuel stations of. Empty reads every state. |
| Fuel types | `ELEC` | Fuel type codes, separated by commas: ELEC, E85, LPG, CNG, LNG, BD, HY, RD. all reads every type. |
| Places | none | Places to read utility rates and solar resource for, as latitude,longitude, separated by semicolons, such as 39.74,-105.17; 40.01,-105.27. Empty leaves those streams out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `fuel_stations` | `id` |  | One row per station: name, fuel type, status, access, address, location, EV charger counts, network, connector types and dates |
| `utility_rates` | `location` |  | One row per chosen place: utility and its average residential, commercial and industrial rates |
| `solar_resource` | `location` |  | One row per chosen place: annual and monthly direct normal, global horizontal and latitude tilt irradiance |

fuel_stations is read again in full at each sync (the API has no changed-since filter), 200 stations a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
