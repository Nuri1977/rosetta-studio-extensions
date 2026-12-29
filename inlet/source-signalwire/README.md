# Inlet source: SignalWire

Reads a [SignalWire](https://signalwire.com/) project into a warehouse: every SMS and call with its price, the phone numbers of the project, call recordings and the applications that answer them.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SignalWire's API documentation, in the shape it documents. This source has **not been run against a real SignalWire account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-signalwire-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SignalWire**, and fill in the form.

## Signing in

**Basic auth** with the **Project ID** and an **API token** from the API page of your SignalWire Space, and the Space's name (acme in acme.signalwire.com).

**Test source** reads the project.

## Settings

| Field | Default | Notes |
|---|---|---|
| Space | required | The name of your SignalWire Space, the first part of its address (acme in acme.signalwire.com). |
| Project ID | required | The Project ID from the API page of the Space. |
| API token | required | Kept in Studio's keystore. An API token of that project, made on the API page. |
| Start date | none | Messages and calls before this day are not read. Empty reads the whole history. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `messages` | `sid` | `date_sent` | One row per SMS or MMS, with its price |
| `calls` | `sid` | `start_time` | One row per call, with its duration and price |
| `phone_numbers` | `sid` |  | One row per phone number of the project |
| `recordings` | `sid` |  | One row per call recording |
| `applications` | `sid` |  | One row per application (LaML bin or webhook set) |

Messages and calls are read from the saved day (DateSent> and StartTime>), 1000 per page, following SignalWire's next_page_uri.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
