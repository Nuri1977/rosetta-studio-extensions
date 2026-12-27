# Inlet source: MantisBT

Reads the projects, issues and issue notes of a [MantisBT](https://mantisbt.org) server (Mantis Bug Tracker 2.x, self-hosted or on MantisHub) into a warehouse, through its REST API (`<your MantisBT>/api/rest`). Attachments are not read.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from MantisBT's API documentation, in the shape it documents. This source has **not been run against a real MantisBT account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mantisbt-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → MantisBT**, and fill in the form.

## Signing in

1. **MantisBT address**: the address you open MantisBT at, such as `https://bugs.example.com`.
2. **API token**: in MantisBT, **My Account → API Tokens → Create API Token**. It is sent in the `Authorization` header and reads what your user can see.

**Test source** reads your own user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| MantisBT address | required | The address you open MantisBT at, such as https://bugs.example.com or https://acme.mantishub.io. Needs MantisBT 2.x with the REST API. |
| API token | required | Kept in Studio's keystore. In MantisBT, My Account → API Tokens → Create API Token. It reads what your user can see. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | With categories and versions as JSON |
| `issues` | `id` |  | 100 a page |
| `issue_notes` | `id` |  | Notes of each issue, read with the issues |

MantisBT's REST API has no filter for changed issues, so every stream is read whole on each sync. Issue notes come with the issues, so they cost no extra requests.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
