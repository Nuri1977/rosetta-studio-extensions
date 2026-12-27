# Inlet source: HCP Terraform

Reads the workspaces, runs, projects, teams, members and agent pools of an [HCP Terraform](https://developer.hashicorp.com/terraform/cloud-docs) organization into a warehouse, through its API (`https://app.terraform.io/api/v2`). Terraform Enterprise works the same way with its own address.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from HCP Terraform's API documentation, in the shape it documents. This source has **not been run against a real HCP Terraform account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-hcp-terraform-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → HCP Terraform**, and fill in the form.

## Signing in

**API token**: a user token (**Account settings → Tokens → Create an API token**) or a team token. Organization tokens cannot list runs, so the `runs` stream needs a user or team token.

**Organization**: the name in `app.terraform.io/app/<organization>`.

**Address**: leave `https://app.terraform.io` for HCP Terraform; give your own for Terraform Enterprise.

**Test source** reads the organization. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A user or team API token: Account settings → Tokens → Create an API token, or an organization's Teams → a team → Team API token. Organization tokens cannot list runs. |
| Organization | required | The organization name, as in app.terraform.io/app/<organization>. |
| Address | `https://app.terraform.io` | Leave as is for HCP Terraform; for Terraform Enterprise give your own address. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `workspaces` | `id` |  | Workspaces, with project, VCS repository and current run |
| `runs` | `id` |  | Runs of every workspace, with status and when they were applied |
| `projects` | `id` |  | Projects |
| `teams` | `id` |  | Teams and their organization access |
| `organization_memberships` | `id` |  | Members, with their user and teams |
| `agent_pools` | `id` |  | Agent pools |

Lists are read 100 at a time by following `links.next`. Every stream is a full refresh; runs are read workspace by workspace. Variables, state versions and their values are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
