# Inlet source: Semgrep

Reads the deployments, projects and code (SAST) and supply chain (SCA) findings of a [Semgrep](https://semgrep.dev/) organization into a warehouse, through its Web API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Semgrep's API documentation, in the shape it documents. This source has **not been run against a real Semgrep account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-semgrep-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Semgrep**, and fill in the form.

## Signing in

**API token**: in Semgrep AppSec Platform, **Settings → Tokens**, then create an API token with **Web API** access. It is sent as a bearer token. **Deployment slug** is your organization's slug, as in `semgrep.dev/orgs/<slug>`.

**Test source** lists the deployments and checks the token can see yours. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Semgrep API token with Web API access: Settings → Tokens in Semgrep AppSec Platform. |
| Deployment slug | required | Your organization's slug, as in semgrep.dev/orgs/<slug>. |
| Start date | none | Read findings relevant since this day (YYYY-MM-DD). Empty for all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `deployments` | `id` |  | The deployments (organizations) the token can see |
| `projects` | `id` |  | Projects (repositories) of the deployment |
| `code_findings` | `id` | `relevant_since` | Code (SAST) findings, with rule, file, line, severity and triage state |
| `supply_chain_findings` | `id` | `relevant_since` | Supply chain (SCA) findings, with the dependency, reachability and fixes |

Findings are read with `since` set to the saved `relevant_since`; a finding whose state changes keeps its `relevant_since`, so run a full refresh now and then to pick up triage changes on older findings.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
