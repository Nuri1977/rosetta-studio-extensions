# Inlet source: Telerivet

Reads a [Telerivet](https://telerivet.com/) messaging project into a warehouse: every SMS, call and chat message with its contact and phone, the contacts and groups of the project, its phones and its automated services.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Telerivet's API documentation, in the shape it documents. This source has **not been run against a real Telerivet account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-telerivet-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Telerivet**, and fill in the form.

## Signing in

**Basic auth** with a **REST API key** (from Account > Developer API) as the user name and an empty password, and the **project ID** shown on the same page.

**Test source** reads the project.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A REST API key from Account > Developer API in Telerivet. |
| Project ID | required | The project ID shown on the same page (it starts with PJ). |
| Start date | none | Messages created before this time are not read. Empty reads the whole history. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `messages` | `id` | `time_created` | One row per message, oldest first, with its custom variables as JSON |
| `contacts` | `id` |  | One row per contact, with its group IDs and variables |
| `groups` | `id` |  | One row per contact group |
| `phones` | `id` |  | One row per phone (Android or a provider route) of the project |
| `services` | `id` |  | One row per automated service |

Messages are read oldest first from the saved time_created (time_created[min]), 500 per page, following Telerivet's next_marker.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
