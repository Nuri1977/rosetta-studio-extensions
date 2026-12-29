# Inlet source: Skilljar

Reads the users, courses, domains and published courses of a [Skilljar](https://www.skilljar.com/) organization into a warehouse, through its API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Skilljar's API documentation, in the shape it documents. This source has **not been run against a real Skilljar account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-skilljar-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Skilljar**, and fill in the form.

## Signing in

**API key**: in Skilljar, **Organization settings → Integrations → API keys**. It is sent as the user name of HTTP basic sign-in, with an empty password.

**Test source** counts the domains. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Skilljar API key: Organization settings → Integrations → API keys. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Every user of the organization |
| `courses` | `id` |  | Every course, with its lesson counts |
| `domains` | `name` |  | The domains (academies) of the organization |
| `published_courses` | `id` |  | Each domain's published courses, with the course, its offer and price |

The streams are read whole on each sync; pick full refresh with overwrite, or append with dedupe on the key.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
