# Inlet source: Argo Workflows

Reads the workflows, workflow templates, cron workflows and archived workflows of one Kubernetes namespace of an [Argo Workflows](https://argoproj.github.io/workflows/) server into a warehouse, through the Argo Server's REST API (`/api/v1`). Each workflow's phase, times and resource use land as columns; templates keep their steps as JSON.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Argo Workflows's API documentation, in the shape it documents. This source has **not been run against a real Argo Workflows account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-argo-workflows-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Argo Workflows**, and fill in the form.

## Signing in

**Argo Server address**: the address of the Argo Server's UI and API (port 2746 by default), such as `https://argo.example.com`. Studio must be able to reach it.

**Access token**: a Kubernetes service account token, such as the output of `argo auth token`; the word `Bearer` in front is fine. The account needs `list` on workflows, workflowtemplates and cronworkflows in the namespace. Leave it empty for a server run with `--auth-mode=server`.

**Namespace**: the namespace to read, such as `argo`.

**Test source** lists one workflow of the namespace. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Argo Server address | required | The address of the Argo Server (its UI and API), such as https://argo.example.com or https://localhost:2746. |
| Access token | none | Kept in Studio's keystore. A Kubernetes service account token, the output of argo auth token (with or without the word Bearer). Leave empty if the server runs with --auth-mode=server. |
| Namespace | required | The Kubernetes namespace to read, such as argo. |
| Read archived workflows | `false` | Reads the workflow archive too. It needs the archive switched on in the server's configuration. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `workflows` | `uid` |  | Workflows in the namespace now, with phase, times and progress |
| `workflow_templates` | `uid` |  | Workflow templates and their steps |
| `cron_workflows` | `uid` |  | Cron workflows, their schedule and last run |
| `archived_workflows` | `uid` |  | Workflows from the archive (with Read archived workflows on) |

Every stream is read whole on each sync, 100 at a time; none has a cursor. Workflows that the server's garbage collection removed are only in the archive.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
