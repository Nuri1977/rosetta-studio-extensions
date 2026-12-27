# Inlet source: Pulumi Cloud

Reads the stacks, stack updates, members and teams of a [Pulumi Cloud](https://www.pulumi.com/product/pulumi-cloud/) organization into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Pulumi's API documentation, in the shape it documents. This source has **not been run against a real Pulumi account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pulumi-cloud-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Pulumi Cloud**, and fill in the form.

## Signing in

**Organization**: the name in the address, `acme` for `app.pulumi.com/acme` (the whole address works too). **Access token**: a personal token (**Personal settings → Access tokens**) or an organization token (**Organization settings → Access tokens**); it is sent as `Authorization: token …`. Members and teams need an admin token. **API address** is only for self-hosted Pulumi Cloud.

**Test source** lists the organization's stacks. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Organization | required | The organization name as it shows in the Pulumi Cloud address: acme for app.pulumi.com/acme. |
| Access token | required | Kept in Studio's keystore. A Pulumi access token: a personal token (Personal settings → Access tokens) or an organization token (Organization settings → Access tokens). Members and teams need an admin token. |
| API address | none | For self-hosted Pulumi Cloud only: the address of its API. Empty for https://api.pulumi.com. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `stacks` | `project_name`, `stack_name` |  | Stacks, with the time of their last update and their resource count (key: project and stack) |
| `stack_updates` | `project_name`, `stack_name`, `version` |  | The updates of each stack: kind, result, times and resource changes (key: project, stack and version) |
| `members` | `github_login` |  | Organization members, with their role |
| `teams` | `name` |  | Teams |

Stack updates are read stack by stack. Every stream is read whole on each sync, so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
