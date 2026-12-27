# Inlet source: Ralph

Reads the data center assets, back office assets, licences, data centers and users of a [Ralph](https://ralph.allegro.tech) server, the open source asset management and CMDB system, into a warehouse, through Ralph's REST API. It only reads.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Ralph's API documentation, in the shape it documents. This source has **not been run against a real Ralph account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ralph-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Ralph**, and fill in the form.

## Signing in

**Server address**: your Ralph server, such as `https://ralph.example.com`. **API token**: from your user page in Ralph, or one an admin made under **API tokens** in the admin panel. It is sent as `Authorization: Token …`, as the API asks.

**Test source** reads one data center. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address of your Ralph server, such as https://ralph.example.com. |
| API token | required | Kept in Studio's keystore. Your API token, from your user page in Ralph (the API token field), or one an admin made in the admin panel under API tokens. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `data_center_assets` | `id` |  | Every data center asset, with its model, rack, server room and data center |
| `back_office_assets` | `id` |  | Every back office asset (laptops, phones), with its user, owner and warehouse |
| `licences` | `id` |  | Every licence, with its software and type |
| `data_centers` | `id` |  | Every data center |
| `users` | `id` |  | Every user |

Every stream is read whole on each sync, following the `next` link of each page. Nested objects (model, rack, user) are kept as their names.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
