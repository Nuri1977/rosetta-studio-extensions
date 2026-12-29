# Inlet source: HighLevel

Reads the contacts, opportunities, pipelines, users and calendars of one [HighLevel](https://www.gohighlevel.com/) sub-account (location) into a warehouse, through the LeadConnector API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from HighLevel's API documentation, in the shape it documents. This source has **not been run against a real HighLevel account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-highlevel-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → HighLevel**, and fill in the form.

## Signing in

**Private integration token**: in the sub-account, open **Settings**, then **Private Integrations**, make an integration with read scopes for contacts, opportunities, users and calendars, and copy the token. It is sent as a bearer token with the `Version: 2021-07-28` header. **Location ID** is the sub-account's ID, shown under **Settings**, **Business Profile**.

**Test source** lists the calendars. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Private integration token | required | Kept in Studio's keystore. Sub-account Settings, Private Integrations: make an integration with read scopes for contacts, opportunities, users and calendars, and copy its token. Sent as a bearer token. |
| Location ID | required | The ID of the sub-account (location), shown in Settings, Business Profile, and in the address of the sub-account. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Contacts with tags and custom fields |
| `opportunities` | `id` |  | Opportunities with value, pipeline stage, status and contact |
| `pipelines` | `id` |  | Pipelines, with their stages as JSON |
| `pipeline_stages` | `id` |  | One row per pipeline stage |
| `users` | `id` |  | Users with access to the sub-account and their role |
| `calendars` | `id` |  | Calendars and their team members |

Every stream is read whole each sync, so status changes are picked up. Contacts and opportunities page through `startAfterId`, following the API's `meta.nextPageUrl`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
