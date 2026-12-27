# Inlet source: Kong Gateway

Reads the configuration of a [Kong Gateway](https://konghq.com/products/kong-gateway) (its services, routes, consumers, plugins, upstreams with their targets, and certificates) into a warehouse, through the Kong Admin API. Kong runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Kong's API documentation, in the shape it documents. This source has **not been run against a real Kong account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kong-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kong Gateway**, and fill in the form.

## Signing in

**Admin API address**: where the Kong Admin API listens, such as `http://localhost:8001`. The Admin API should not be open to the internet; reach it from a network that may.

**Admin token**: only for Kong Enterprise with RBAC on, sent in the `Kong-Admin-Token` header and kept in Studio's keystore. Leave it empty for open-source Kong.

**Workspace**: only for Kong Enterprise, to read one workspace.

**Test source** reads the first service. Certificates are read without their keys; plugin settings are kept whole in `config`, which can hold secrets a plugin was given, so look at a plugin's settings before sharing the table.

## Settings

| Field | Default | Notes |
|---|---|---|
| Admin API address | required | The address of the Kong Admin API, such as https://kong-admin.example.com or http://localhost:8001. |
| Admin token | none | Kept in Studio's keystore. Kong Enterprise with RBAC on: a user token, sent as Kong-Admin-Token. Leave empty when the Admin API needs none. |
| Workspace | none | Kong Enterprise: the workspace to read, such as default. Leave empty for open-source Kong. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `services` | `id` |  | Upstream services |
| `routes` | `id` |  | Routes and the service each sends to |
| `consumers` | `id` |  | Consumers |
| `plugins` | `id` |  | Plugins, with their settings |
| `upstreams` | `id` |  | Load balancers |
| `targets` | `id` |  | The targets of each upstream |
| `certificates` | `id` |  | Certificates and their server names (no keys) |

The Admin API has no change filter, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
