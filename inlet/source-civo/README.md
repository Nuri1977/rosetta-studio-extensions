# Inlet source: Civo

Reads the instances, Kubernetes clusters, networks, firewalls, volumes and load balancers of a [Civo](https://www.civo.com) account into a warehouse, through the Civo API (`https://api.civo.com/v2`). Civo keeps each region apart, so the source reads every region you name and adds a `region` column.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Civo's API documentation, in the shape it documents. This source has **not been run against a real Civo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-civo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Civo**, and fill in the form.

## Signing in

1. **API key**: in the Civo dashboard, **Settings → Profile → Security** (or **Account → API keys**). It is sent as `Authorization: Bearer <key>`.
2. **Regions**: the regions to read, separated by commas, such as `LON1, FRA1`.

**Test source** reads your quota. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In the Civo dashboard, your profile → Settings → Profile → Security, or Account → API keys. |
| Regions | `LON1` | The Civo regions to read, separated by commas, such as LON1, FRA1, NYC1, PHX1. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `instances` | `id` |  | Per region, 100 a page |
| `kubernetes_clusters` | `id` |  | Per region, with node pools as JSON |
| `networks` | `id` |  | Per region |
| `firewalls` | `id` |  | Per region, with rule counts |
| `volumes` | `id` |  | Per region |
| `load_balancers` | `id` |  | Per region, with backends as JSON |

Every stream is read whole on each sync, once for each region.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
