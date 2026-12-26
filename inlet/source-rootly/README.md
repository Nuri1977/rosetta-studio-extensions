# Inlet source: Rootly

Reads the incidents, services, teams, severities and users of a [Rootly](https://rootly.com) organization into a warehouse, through Rootly's REST API (`https://api.rootly.com/v1`, in the JSON:API format).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Rootly's API documentation, in the shape it documents. This source has **not been run against a real Rootly account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rootly-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Rootly**, and fill in the form.

## Signing in

1. **API key**: in Rootly, **Organization settings → API keys**, generate a key. A global key reads every team; a team key only its team. It is sent as a bearer token.

**Test source** reads your user (`GET /v1/users/me`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Rootly API key: in Rootly, Organization settings → API keys, generate a key (a global key reads every team). |
| Start date | none | Read incidents changed on or after this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `incidents` | `id` | `updated_at` | The incident's fields come from its attributes; severity name taken out; labels and services as JSON |
| `services` | `id` |  |  |
| `teams` | `id` |  | Rootly teams (groups) |
| `severities` | `id` |  |  |
| `users` | `id` |  |  |

Incidents are read from the start date, then only those changed since the last one read, less an hour, with `filter[updated_at][gt]`; records older than that are dropped as well. The other streams are read whole on each sync. Lists are read 100 records a page, following the answer's next link.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
