# Inlet source: Dependency-Track

Reads the projects (with their risk counts), components, vulnerability findings, policy violations and policies of an [OWASP Dependency-Track](https://dependencytrack.org) server into a warehouse, through its REST API (`/api/v1`). Dependency-Track runs on your own server, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Dependency-Track's API documentation, in the shape it documents. This source has **not been run against a real Dependency-Track account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-dependency-track-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Dependency-Track**, and fill in the form.

## Signing in

**API server address**: the address of the API server, which answers under `/api` (often not the same address as the front end).

**API key**: in Dependency-Track, **Administration** → **Access Management** → **Teams**, pick or add a team with the **VIEW_PORTFOLIO** and **VIEW_VULNERABILITY** permissions (and **VIEW_POLICY_VIOLATION** for violations), and copy one of its API keys. It is sent in the `X-Api-Key` header and kept in Studio's keystore.

**Test source** reads the first project.

## Settings

| Field | Default | Notes |
|---|---|---|
| API server address | required | The address of the Dependency-Track API server, such as https://dtrack-api.example.com (the server that answers under /api). |
| API key | required | Kept in Studio's keystore. An API key of a team (Administration → Access Management → Teams) with the VIEW_PORTFOLIO and VIEW_VULNERABILITY permissions. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `uuid` |  | Projects, with their risk score and counts by severity |
| `components` | `uuid` |  | The components of each active project |
| `findings` | `matrix` |  | Each vulnerability found in each active project's components, suppressed ones too |
| `policy_violations` | `uuid` |  | Policy violations across the portfolio |
| `policies` | `uuid` |  | Policies and their conditions |

The API has no change filter, so every stream is read whole on each sync. Components and findings are read for active projects only.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
