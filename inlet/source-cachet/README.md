# Inlet source: Cachet

Reads the components, component groups, incidents and metrics of a [Cachet](https://cachethq.io) status page into a warehouse, through its API (`<your page>/api/v1`), with or without an API token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Cachet's API documentation, in the shape it documents. This source has **not been run against a real Cachet account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-cachet-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Cachet**, and fill in the form.

## Signing in

1. **Cachet URL**: the address of your status page.
2. **API token** (optional): a Cachet user's API token, from their profile in the dashboard. It is sent as the `X-Cachet-Token` header. Without it only what the page shows the public is read; with it, hidden incidents are read too.

**Test source** pings the API (`GET /api/v1/ping`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Cachet URL | required | The address of your Cachet status page, such as https://status.example.com. |
| API token | none | Kept in Studio's keystore. The API token of a Cachet user (Dashboard → your profile). Public lists can be read without it; with it, hidden incidents are read too. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `components` | `id` |  | Every component, with its status |
| `component_groups` | `id` |  | Every component group |
| `incidents` | `id` |  | Every incident (hidden ones only with a token) |
| `metrics` | `id` |  | Every metric's settings; its points are not read |

Pages come 100 records at a time, following the API's next-page links. The API has no filter for what changed, so every stream is read whole on each sync. Cachet gives times without a time zone; they are read as UTC. Subscribers are not read. This reads the v1 API of Cachet 2.x.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
