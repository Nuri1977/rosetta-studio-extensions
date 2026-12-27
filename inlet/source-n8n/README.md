# Inlet source: n8n

Reads the workflows, executions, tags and users of an [n8n](https://n8n.io) instance into a warehouse, through n8n's public REST API (`/api/v1`). It works with n8n Cloud and with your own n8n server.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from n8n's API documentation, in the shape it documents. This source has **not been run against a real n8n account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-n8n-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → n8n**, and fill in the form.

## Signing in

**n8n address**: your instance's address, such as `https://acme.app.n8n.cloud` or `https://n8n.example.com`. Studio must be able to reach it.

**API key**: in n8n, open **Settings → n8n API** and make a key. It is sent in the `X-N8N-API-KEY` header. On a free trial of n8n Cloud the API is not offered.

**Read users**: only the instance owner or an admin may list users; switch it off for any other key.

**Test source** reads one workflow. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| n8n address | required | The address of your n8n instance, such as https://acme.app.n8n.cloud or https://n8n.example.com. |
| API key | required | Kept in Studio's keystore. An API key from Settings, n8n API. |
| Read users | `true` | Read the users too. Only the instance owner or an admin may list them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `workflows` | `id` |  | Every workflow, with its nodes and settings kept whole |
| `executions` | `id` |  | Past executions, with their status and times; n8n keeps only as many as its pruning settings allow |
| `tags` | `id` |  | Workflow tags |
| `users` | `id` |  | The instance's users and roles (owner or admin key only) |

n8n pages with a cursor, 250 at a time. It has no changed-since filter, so each stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
