# Inlet source: Nomad

Reads the jobs, nodes, allocations, deployments and evaluations of a [HashiCorp Nomad](https://developer.hashicorp.com/nomad) cluster into a warehouse, through Nomad's HTTP API (`/v1`). Nomad runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Nomad's API documentation, in the shape it documents. This source has **not been run against a real Nomad account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nomad-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Nomad**, and fill in the form.

## Signing in

**Nomad address**: the address of a Nomad server or client agent, such as `http://nomad.example.com:4646`. Studio must be able to reach it.

**ACL token**: when ACLs are on, the Secret ID of a token whose policy can read the namespaces you want (`read` on the namespace), read nodes (`node { policy = "read" }`) and read the agent (`agent { policy = "read" }`). Leave it empty when ACLs are off. It is sent in the `X-Nomad-Token` header.

**Namespace**: `*` reads every namespace the token can see.

**Test source** reads the agent's own details. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Nomad address | required | The address of a Nomad server or client agent, such as http://nomad.example.com:4646. |
| ACL token | none | Kept in Studio's keystore. The Secret ID of an ACL token with read access to the namespaces, nodes and agent. Leave empty when ACLs are off. |
| Namespace | `*` | The namespace to read, or * for every namespace the token can see. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `jobs` | `namespace`, `id` |  | Every job, with its summary; keyed by namespace and ID |
| `nodes` | `id` |  | Client nodes, with drivers and drain state |
| `allocations` | `id` |  | Allocations and their task states |
| `deployments` | `id` |  | Deployments and their task group progress |
| `evaluations` | `id` |  | Scheduler evaluations, as long as Nomad keeps them (garbage collection removes old ones) |

Nomad gives times in nanoseconds; they are written as timestamps. Every stream is read whole on each sync, 200 records a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
