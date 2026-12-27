# Inlet source: Rancher

Reads the clusters, nodes, projects, users and global role bindings of a [Rancher](https://www.rancher.com) server, the Kubernetes management platform, into a warehouse, through its v3 API (`/v3`). Rancher runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Rancher's API documentation, in the shape it documents. This source has **not been run against a real Rancher account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rancher-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Rancher**, and fill in the form.

## Signing in

**Rancher address**: the address of your Rancher server, such as `https://rancher.example.com`. Studio must be able to reach it.

**API key**: in Rancher, open your avatar, then **Account & API Keys → Create API Key**, with **No scope**, and copy the bearer token (`token-xxxxx:…`). It reads what your user can see; users and role bindings need an admin or a user with those permissions.

**Test source** reads your own user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Rancher address | required | The address of your Rancher server, such as https://rancher.example.com. |
| API key | required | Kept in Studio's keystore. The bearer token of an API key (token-xxxxx:secret), made under your avatar, Account & API Keys, with no scope. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `clusters` | `id` |  | Downstream clusters, with their state, version and capacity |
| `nodes` | `id` |  | Nodes in every cluster, with their roles |
| `projects` | `id` |  | Projects in every cluster |
| `users` | `id` |  | Local and external users |
| `global_role_bindings` | `id` |  | Global roles given to users and groups |

Rancher pages with next links, 1000 at a time. It has no changed-since filter, so each stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
