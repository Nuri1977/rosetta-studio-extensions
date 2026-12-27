# Inlet source: Jenkins

Reads the jobs, recent builds, agents (nodes), views and build queue of a [Jenkins](https://www.jenkins.io) server into a warehouse, through its remote access API (`/api/json` on each page).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Jenkins's API documentation, in the shape it documents. This source has **not been run against a real Jenkins account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-jenkins-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Jenkins**, and fill in the form.

## Signing in

**Jenkins address**: the address you open Jenkins at, with its path if it has one (`https://ci.example.com/jenkins`).

**User name** and **API token**: in Jenkins, open your name (top right) → **Security** → **API Token** → **Add new token**. The user needs Overall/Read and Job/Read.

**Test source** reads the list of jobs. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Jenkins address | required | The address you open Jenkins at, such as https://jenkins.example.com or https://ci.example.com/jenkins. |
| User name | required | The Jenkins user the API token belongs to. |
| API token | required | Kept in Studio's keystore. In Jenkins, your name (top right) → Security → API Token → Add new token. The user needs Overall/Read and Job/Read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `jobs` | `name` |  | Top-level jobs (a folder shows as one job), with their last build numbers |
| `builds` | `job_name`, `number` |  | The builds Jenkins keeps on each job's page (the last 100 or so), with result and duration in milliseconds |
| `nodes` | `display_name` |  | Agents, the built-in node included |
| `views` | `name` |  | Views |
| `queue_items` | `id` |  | What is waiting in the build queue now |

The API has no changed-since filter, so every stream is read whole on each sync. Jobs inside folders are not read yet.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
