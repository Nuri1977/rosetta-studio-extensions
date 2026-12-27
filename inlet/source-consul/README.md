# Inlet source: Consul

Reads the nodes, service instances, health checks and agent members of a [HashiCorp Consul](https://developer.hashicorp.com/consul) datacenter into a warehouse, through Consul's HTTP API (`/v1`). Consul runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Consul's API documentation, in the shape it documents. This source has **not been run against a real Consul account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-consul-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Consul**, and fill in the form.

## Signing in

**Consul address**: the address of a Consul agent, such as `http://consul.example.com:8500`. Studio must be able to reach it.

**ACL token**: when ACLs are on, the Secret ID of a token whose policy can read nodes (`node_prefix "" { policy = "read" }`), services (`service_prefix "" { policy = "read" }`) and the agent (`agent_prefix "" { policy = "read" }`). Leave it empty when ACLs are off. It is sent in the `X-Consul-Token` header.

**Datacenter**: leave empty to read the agent's own datacenter.

**Test source** reads the agent's own details. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Consul address | required | The address of a Consul agent, such as http://consul.example.com:8500. |
| ACL token | none | Kept in Studio's keystore. The Secret ID of an ACL token that can read nodes, services and the agent. Leave empty when ACLs are off. |
| Datacenter | none | The datacenter to read. Leave empty for the agent's own. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `nodes` | `datacenter`, `node` |  | Catalog nodes, keyed by datacenter and node name |
| `service_instances` | `node`, `id` |  | Service instances registered on each node, read node by node |
| `checks` | `node`, `check_id` |  | Every health check and its current status |
| `members` | `name` |  | The agent's view of the gossip pool (status 1 is alive) |

Consul does not page these lists, so every stream is read whole on each sync. Only the nodes, checks and instances that the token can see are read; Consul leaves the rest out without an error.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
