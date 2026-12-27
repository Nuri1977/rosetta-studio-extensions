# Inlet source: TOPdesk

Reads the incidents, persons, operators and branches of a [TOPdesk](https://www.topdesk.com/) service management environment into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from TOPdesk's API documentation, in the shape it documents. This source has **not been run against a real TOPdesk account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-topdesk-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → TOPdesk**, and fill in the form.

## Signing in

**TOPdesk address**: such as `https://acme.topdesk.net`. **Login name** and **Application password**: the operator the source reads as, and an application password made under **My settings → Application passwords** (not the operator's own password). They are sent with HTTP Basic sign-in; the operator's permissions decide what is read.

**Test source** reads the API version. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| TOPdesk address | required | The address of your TOPdesk environment, such as https://acme.topdesk.net. |
| Login name | required | The login name of the operator the source reads as. Its permissions decide what is read (incidents, persons, operators, branches). |
| Application password | required | Kept in Studio's keystore. An application password for that operator: in TOPdesk, My settings → Application passwords → Add. (Not the operator's own password.) |
| Start date | none | Read incidents changed on or after this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `incidents` | `id` | `modification_date` | Incidents, with caller, category, priority, status and operator |
| `persons` | `id` |  | Persons (callers), with their branch and department |
| `operators` | `id` |  | Operators, with their branch and department |
| `branches` | `id` |  | Branches, with their addresses |

Incidents are read again from an hour before the last change seen (modificationDate in a FIQL query, oldest first).

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
