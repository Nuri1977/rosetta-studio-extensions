# Inlet source: Tuleap

Reads the projects, trackers, artifacts, user groups and Git repositories of a [Tuleap](https://www.tuleap.org/) server into a warehouse, through Tuleap's REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tuleap's API documentation, in the shape it documents. This source has **not been run against a real Tuleap account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tuleap-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tuleap**, and fill in the form.

## Signing in

**Tuleap address**: the address of the server, such as `https://tuleap.example.com` (Tuleap Cloud or your own).

**Personal access key**: made under your account **→ Keys & tokens → Generate new key**, with the REST scope, and sent in the `X-Auth-AccessKey` header. It reads the projects and trackers your account can see.

**Test source** lists one project. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Tuleap address | required | The address of your Tuleap server, such as https://tuleap.example.com. |
| Personal access key | required | Kept in Studio's keystore. A personal access key with the REST scope, from your account → Keys & tokens → Generate new key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Projects your account can see |
| `trackers` | `id` |  | Trackers of each project |
| `artifacts` | `id` |  | Artifacts (items) of each tracker, with every field value in `values` |
| `user_groups` | `id` |  | User groups of each project |
| `git_repositories` | `id` |  | Git repositories of each project (Git plugin) |

Every stream is read whole each sync: 50 projects, trackers or repositories a page, 100 artifacts a page. A project without the Git plugin has no Git repositories.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
