# Inlet source: Novu

Reads the subscribers, workflows, topics and notification activity of one [Novu](https://novu.co/) environment into a warehouse, through its REST API (v1).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Novu's API documentation, in the shape it documents. This source has **not been run against a real Novu account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-novu-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Novu**, and fill in the form.

## Signing in

**Secret key**: in Novu, **Settings → API Keys**, the secret key of the environment to read. It is sent as `Authorization: ApiKey …`.

**Region**: `us` for api.novu.co, `eu` for eu.api.novu.co.

**Test source** lists one subscriber. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Secret key | required | Kept in Studio's keystore. The secret key of one Novu environment: Settings → API Keys. |
| Region | `us` | Where the Novu account lives: us (api.novu.co) or eu (eu.api.novu.co). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `subscribers` | `id` |  | Subscribers, with their contact details and channel settings |
| `workflows` | `id` |  | Workflows, with their triggers and steps |
| `topics` | `id` |  | Topics, with their subscribers |
| `notifications` | `id` |  | The activity feed: one row for each triggered notification, with its subscriber and workflow |

Every stream is read whole on each sync (pages count up from 0), so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
