# Inlet source: Cloudsmith

Reads the repositories, packages, members and teams of a [Cloudsmith](https://cloudsmith.com) workspace into a warehouse, through its API (`https://api.cloudsmith.io/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Cloudsmith's API documentation, in the shape it documents. This source has **not been run against a real Cloudsmith account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-cloudsmith-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Cloudsmith**, and fill in the form.

## Signing in

**API key**: your key from the user menu → **API Settings**, or a service account's key with read access to the workspace. It is sent as `X-Api-Key`.

**Workspace**: the slug in `cloudsmith.io/~<workspace>`.

**Test source** reads the workspace. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your API key (user menu → API Settings), or a service account's key with read access to the workspace. |
| Workspace | required | The workspace (organization) slug, as in cloudsmith.io/~<workspace>. |
| Start date | none | Only read packages uploaded on or after this day. Leave empty to read every package. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `repositories` | `slug_perm` |  | Repositories, with package count, size and downloads |
| `packages` | `slug_perm` | `uploaded_at` | Packages of every repository, with format, version, status and checksum |
| `members` | `user_id` |  | Workspace members, with role and two-factor status |
| `teams` | `slug_perm` |  | Teams |

Lists are read 100 at a time with `page` and `page_size`. Packages are read repository by repository, and after the first sync only those uploaded since the last one (`query=uploaded:>DATE`, then filtered to the saved time); the other streams are full refreshes. Deleted packages are not seen; a full refresh picks them up.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
