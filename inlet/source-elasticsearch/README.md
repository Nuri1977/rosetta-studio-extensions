# Inlet source: Elasticsearch

Reads the indices, nodes, cluster health, aliases, data streams and index templates of an [Elasticsearch](https://www.elastic.co/elasticsearch) cluster into a warehouse, through its REST API. It reads what the cluster says about itself, not the documents in the indices.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Elastic's API documentation, in the shape it documents. This source has **not been run against a real Elastic account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-elasticsearch-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Elasticsearch**, and fill in the form.

## Signing in

**Cluster address**: the address of the cluster or of Elastic Cloud's endpoint, such as `https://my-cluster.es.eu-west-1.aws.elastic.cloud`. Studio must be able to reach it.

**API key**: an encoded API key from **Stack Management → API keys** (sent as `Authorization: ApiKey …`). It needs the `monitor` and `view_index_metadata` privileges, or read them through a role. Without a key, a **user name** and **password** are sent as basic sign-in.

**Test source** names the cluster and its version. The key and password are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Cluster address | required | The address of the cluster, such as https://my-cluster.es.eu-west-1.aws.elastic.cloud or http://localhost:9200. |
| API key | none | Kept in Studio's keystore. An encoded API key (the one shown once when the key is made). Leave empty to sign in with a user name and password instead. |
| User name | none | Used only when API key is empty. |
| Password | none | Kept in Studio's keystore. Used only when API key is empty. |
| Include hidden and system indices | `false` | Also lists indices whose names start with a dot. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `indices` | `uuid` |  | One row per index: health, shard counts, documents and size in bytes |
| `nodes` | `id` |  | One row per node, with its roles, load and memory use |
| `cluster_health` | `cluster_name` |  | One row: the cluster's health when the sync ran |
| `aliases` | `alias`, `index` |  | One row per alias and index |
| `data_streams` | `name` |  | Every data stream and its backing indices |
| `index_templates` | `name` |  | Composable index templates |

Every stream is read whole on each sync; none has a cursor.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
