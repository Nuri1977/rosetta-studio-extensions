# Inlet source: Scalr

Reads the environments, workspaces, runs and tags of a [Scalr](https://scalr.com/) account (Terraform and OpenTofu automation) into a warehouse, through its REST API (v3).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Scalr's API documentation, in the shape it documents. This source has **not been run against a real Scalr account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-scalr-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Scalr**, and fill in the form.

## Signing in

**Account**: the first part of your Scalr address, `acme` for `acme.scalr.io`. **API token**: a personal access token from your profile, or a service account token with read access to environments, workspaces and runs. It is sent as a bearer token.

**Test source** counts the environments. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Account | required | The first part of your Scalr address: acme for acme.scalr.io (the whole address works too). |
| API token | required | Kept in Studio's keystore. A Scalr API token: your profile → Personal access tokens, or a service account token with read access to environments, workspaces and runs. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `environments` | `id` |  | Environments |
| `workspaces` | `id` |  | Workspaces, with their platform, version, environment and current run |
| `runs` | `id` |  | The runs of each workspace, with their status and source |
| `tags` | `id` |  | Tags |

Runs are read workspace by workspace. Every stream is read whole on each sync, so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
