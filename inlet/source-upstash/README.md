# Inlet source: Upstash

Reads the Redis databases, Vector indexes and teams of an [Upstash](https://upstash.com) account into a warehouse, through the Upstash Developer API (`https://api.upstash.com/v2`), with your email and a Developer API key. It reads the settings and limits of each database, not the data stored in them.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Upstash's API documentation, in the shape it documents. This source has **not been run against a real Upstash account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-upstash-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Upstash**, and fill in the form.

## Signing in

1. **Email**: the address you sign in to the Upstash console with.
2. **API key**: in the console, **Account → Developer API**, create a key; a Read Only key is enough. Both are sent as HTTP basic auth. The Developer API works for native Upstash accounts, not ones made through Vercel or Fly.io.

**Test source** lists your teams (`GET /v2/teams`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Email | required | The email address you sign in to the Upstash console with. |
| API key | required | Kept in Studio's keystore. In the Upstash console, Account → Developer API: create a Read Only key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `redis_databases` | `database_id` |  | Every Redis database: name, plan, regions, state, endpoint and limits (its password and REST tokens are never read into the warehouse) |
| `vector_indexes` | `id` |  | Every Vector index: model, dimensions, similarity function and limits (no tokens) |
| `teams` | `team_id` |  | Every team you belong to |

Each list comes whole in one answer, and every stream is read whole on each sync. `creation_time` comes in seconds and is written as a time stamp. Databases of a team are listed only when the key belongs to that team.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
