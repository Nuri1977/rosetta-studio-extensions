# Inlet source: OpenSearch

Reads the indices, nodes, cluster health, aliases, data streams and Index State Management (ISM) policies of an [OpenSearch](https://opensearch.org/) cluster into a warehouse, through its REST API. It reads what the cluster says about itself, not the documents in the indices.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OpenSearch's API documentation, in the shape it documents. This source has **not been run against a real OpenSearch account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-opensearch-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OpenSearch**, and fill in the form.

## Signing in

**Cluster address**: the address of the cluster, such as `https://search-logs-abc123.eu-west-1.es.amazonaws.com`. Studio must be able to reach it.

**User name** and **password**: an internal user of the Security plugin, sent as basic sign-in. On Amazon OpenSearch Service that needs fine-grained access control; signing requests with AWS IAM keys is not supported. The user needs the `cluster_monitor` and `indices_monitor` permissions, and access to the ISM API for the policies.

**Test source** names the cluster and its version. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Cluster address | required | The address of the cluster, such as https://search-logs-abc123.eu-west-1.es.amazonaws.com or https://localhost:9200. |
| User name | required | An internal user of the Security plugin (on Amazon OpenSearch Service, the master user or another fine-grained access user). |
| Password | required | Kept in Studio's keystore. That user's password. |
| Include hidden and system indices | `false` | Also lists indices whose names start with a dot. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `indices` | `uuid` |  | One row per index: health, shard counts, documents and size in bytes |
| `nodes` | `id` |  | One row per node, with its roles, load and memory use |
| `cluster_health` | `cluster_name` |  | One row: the cluster's health when the sync ran |
| `aliases` | `alias`, `index` |  | One row per alias and index |
| `data_streams` | `name` |  | Every data stream and its backing indices |
| `ism_policies` | `policy_id` |  | Index State Management policies, read 100 at a time |

Every stream is read whole on each sync; none has a cursor.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
