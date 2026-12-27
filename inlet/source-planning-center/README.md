# Inlet source: Planning Center

Reads people, households and lists from People, service types and their plans from Services, and events from Calendar, for one [Planning Center](https://www.planningcenter.com/) organization, into a warehouse, through Planning Center's API (JSON:API, version 2). Fields in each record's `attributes` land as columns.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Planning Center's API documentation, in the shape it documents. This source has **not been run against a real Planning Center account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-planning-center-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Planning Center**, and fill in the form.

## Signing in

**Application ID** and **Secret**: a personal access token, made under **Personal Access Tokens** at `api.planningcenteronline.com`. It is sent with Basic sign-in and reads with the rights of the person who made it, in each product that person can use.

**Test source** reads the organization's name from People. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Application ID | required | The application ID of a personal access token, made at api.planningcenteronline.com. |
| Secret | required | Kept in Studio's keystore. The secret of that personal access token. |
| People from | none | The first sync reads people changed on or after this day. Leave empty for all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `people` | `id` | `updated_at` | People, read from the last updated time saved |
| `households` | `id` |  | Households and their primary contact |
| `lists` | `id` |  | People lists and how many people each holds |
| `service_types` | `id` |  | Service types in Services |
| `plans` | `id` |  | Plans of each service type |
| `events` | `id` |  | Calendar events and their approval status |

Planning Center allows 100 calls every 20 seconds per token and answers 429 past that; the source waits as `Retry-After` says. Fields about a person's health, birthday or contact details are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
