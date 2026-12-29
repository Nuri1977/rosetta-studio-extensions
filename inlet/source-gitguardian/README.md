# Inlet source: GitGuardian

Reads the secret incidents, the monitored sources (repositories and other perimeters) and the members of a [GitGuardian](https://www.gitguardian.com/) workspace into a warehouse, through its public API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from GitGuardian's API documentation, in the shape it documents. This source has **not been run against a real GitGuardian account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gitguardian-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GitGuardian**, and fill in the form.

## Signing in

**API key**: in the GitGuardian dashboard, **API → Personal access tokens** (or a service account), with the `incidents:read`, `sources:read` and `members:read` scopes. It is sent as `Authorization: Token …`.

**Test source** calls the health endpoint, which checks the key. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A personal access token or service account token: API → Personal access tokens in the GitGuardian dashboard, with the incidents:read, sources:read and members:read scopes. |
| Region | `us` | us (api.gitguardian.com), eu (api.eu1.gitguardian.com) or self-hosted. |
| Self-hosted API address | none | Only for self-hosted: the API address, such as https://gitguardian.acme.com/exposed. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `secret_incidents` | `id` |  | Secret incidents, with the detector, status, severity, validity and risk score |
| `sources` | `id` |  | Monitored sources, with their health and incident counts |
| `members` | `id` |  | Workspace members and their roles |

Every stream is read whole on each sync, following the `rel="next"` cursor link; an incident's status changes after it is opened, so pick full refresh with overwrite, or append with dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
