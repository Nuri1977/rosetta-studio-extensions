# Inlet source: JFrog Artifactory

Reads the repositories, storage use per repository, builds, build runs, users and groups of a [JFrog Artifactory](https://jfrog.com/artifactory/) instance into a warehouse, through the Artifactory REST API (`/artifactory/api`). It works with the JFrog cloud and with a self-hosted Artifactory.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from JFrog's API documentation, in the shape it documents. This source has **not been run against a real JFrog account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-artifactory-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → JFrog Artifactory**, and fill in the form.

## Signing in

**JFrog address**: the address of your JFrog Platform (`https://acme.jfrog.io`), or of your own Artifactory.

**Access token**: in the JFrog Platform, **Administration** → **User Management** → **Access Tokens** → **Generate Token**, or your name → **Edit Profile** → **Generate an Identity Token**. Storage use, users and groups need an admin token.

**Test source** reads the Artifactory version. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| JFrog address | required | The address of your JFrog Platform, such as https://acme.jfrog.io, or of a self-hosted Artifactory. |
| Access token | required | Kept in Studio's keystore. In the JFrog Platform, Administration → User Management → Access Tokens → Generate Token, or your name → Edit Profile → Generate an Identity Token. Storage use, users and groups need an admin token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `repositories` | `key` |  | Repositories with their type (local, remote, virtual, federated) and package type |
| `storage` | `repo_key` |  | Storage use per repository (files, folders, bytes), with a TOTAL row |
| `builds` | `name` |  | Build names published with build info, with when the last run started |
| `build_runs` | `build_name`, `number` |  | Runs (build numbers) of each build, with when they started |
| `users` | `name` |  | Users with their realm |
| `groups` | `name` |  | Groups |

The API has no changed-since filter, so every stream is read whole on each sync. Artifacts themselves are not listed.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
