# Inlet source: SonarCloud

Reads the projects, issues and quality gates of a [SonarCloud](https://sonarcloud.io) (now SonarQube Cloud) organization into a warehouse, through the SonarCloud Web API (`https://sonarcloud.io/api`), with a token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SonarCloud's API documentation, in the shape it documents. This source has **not been run against a real SonarCloud account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sonarcloud-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SonarCloud**, and fill in the form.

## Signing in

1. **Token**: in SonarCloud, **My Account → Security**, generate a token. It is sent as `Authorization: Bearer <token>`. Listing projects needs the **Administer** permission on the organization.
2. **Organization key**: the key in the organization's address, `sonarcloud.io/organizations/<key>`.

**Test source** lists one project of the organization (`GET /api/projects/search`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Token | required | Kept in Studio's keystore. In SonarCloud, My Account → Security: generate a token. Listing projects needs the Administer permission on the organization. |
| Organization key | required | The key of the organization, as in sonarcloud.io/organizations/<key>. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `key` |  | Every project of the organization, with its last analysis |
| `issues` | `key` |  | Every issue of the organization's projects (the API gives at most the first 10,000) |
| `quality_gates` | `id` |  | The organization's quality gates |

Pages come 100 records at a time. The issue search stops at 10,000 results, so an organization with more issues gets the first 10,000. Every stream is read whole on each sync. Measures, hotspots and analysis history are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
