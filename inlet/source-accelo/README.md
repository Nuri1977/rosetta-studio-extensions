# Inlet source: Accelo

Reads the companies, contacts, projects (jobs), tickets (issues) and staff of an [Accelo](https://www.accelo.com/) deployment into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Accelo's API documentation, in the shape it documents. This source has **not been run against a real Accelo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-accelo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Accelo**, and fill in the form.

## Signing in

**Service application**: in Accelo, **Configurations → API → Register Application**, pick the type **Service**, and copy its client ID and secret. The source gets an access token for it (scope `read(all)`) from your deployment's token address and renews it when needed.

**Test source** reads one staff member. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Deployment | required | The first part of your Accelo address: acme for acme.accelo.com. |
| Client ID | required | The client ID of a service application: Configurations → API → Register Application, type Service. |
| Client secret | required | Kept in Studio's keystore. The client secret of the same application. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `companies` | `id` |  | One row per company, with its standing (active or not) and last interaction |
| `contacts` | `id` |  | One row per contact |
| `jobs` | `id` |  | One row per project (job), with what it is for, its manager, standing and dates |
| `issues` | `id` |  | One row per ticket (issue), with its company, assignee, standing and dates |
| `staff` | `id` |  | One row per staff member, with the access level |

All streams are read whole on every sync with every field (_fields=_ALL), 100 a page. Accelo sends dates as seconds since 1970; the source writes them as times.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
