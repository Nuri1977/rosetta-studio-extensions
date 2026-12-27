# Inlet source: Buddy.Works

Reads the projects, pipelines, pipeline executions, members and groups of a [Buddy.Works](https://buddy.works/) workspace (CI/CD) into a warehouse, through the Buddy REST API, in the US or EU cloud or on Buddy On-Premises.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Buddy.Works's API documentation, in the shape it documents. This source has **not been run against a real Buddy.Works account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-buddy-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Buddy.Works**, and fill in the form.

## Signing in

**Personal access token**: made under **My profile → API tokens** in Buddy, with the scopes `WORKSPACE`, `PROJECT_INFO`, `EXECUTION_INFO` and `MEMBER_EMAIL`. It is sent as `Authorization: Bearer …`.

**Workspace**: the workspace's domain, as in `app.buddy.works/acme`.

**API address**: `https://api.buddy.works` (US), `https://api.eu.buddy.works` (EU), or your server's API address.

**Test source** reads the workspace's name. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. A personal access token from My profile → API tokens in Buddy, with the WORKSPACE, PROJECT_INFO, EXECUTION_INFO and MEMBER_EMAIL scopes. |
| Workspace | required | The workspace's domain, as in its address: acme in app.buddy.works/acme. |
| API address | `https://api.buddy.works` | https://api.buddy.works for the US cloud, https://api.eu.buddy.works for the EU cloud, or https://{your-server}/api for Buddy On-Premises. |
| Executions from | none | Executions that started before this day are left out. Leave empty for all. |
| Look back (days) | `1` | Each sync keeps executions that started this many days before the last one saved again, so running ones are updated when they finish. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `name` |  | Projects of the workspace |
| `pipelines` | `id` |  | Pipelines of each project, with their last execution |
| `executions` | `id` | `start_date` | Executions of each pipeline, with status, branch, revision and times |
| `members` | `id` |  | Members of the workspace |
| `groups` | `id` |  | Groups of the workspace |

Buddy lists executions newest first with no date filter, so each sync pages through every execution of every pipeline and keeps those that started on or after **Look back** days before the last start saved, so running ones are updated when they finish.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
