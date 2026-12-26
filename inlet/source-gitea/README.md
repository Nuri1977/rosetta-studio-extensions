# Inlet source: Gitea

Reads the repositories, organizations, issues, pull requests and releases of a self-hosted [Gitea](https://about.gitea.com) server (or Forgejo, such as Codeberg) into a warehouse, through its REST API (`<address>/api/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Gitea's API documentation, in the shape it documents. This source has **not been run against a real Gitea account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gitea-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Gitea**, and fill in the form.

## Signing in

1. **Gitea address**: the address you open it at.
2. **Access token**: in Gitea, **Settings → Applications → Generate new token**, with read access to repository, issue, organization and user. It is sent as `Authorization: token …`.

**Test source** reads your own user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Gitea address | required | The address you open Gitea or Forgejo at, such as https://git.example.com or https://codeberg.org. |
| Access token | required | Kept in Studio's keystore. In Gitea, Settings → Applications → Generate new token, with read access to repository, issue, organization and user. |
| Start date | none | Read issues and pull requests updated on or after this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `repositories` | `id` |  | Every repository the token can see |
| `organizations` | `id` |  | Organizations you belong to |
| `issues` | `id` | `updated_at` | Issues in every repository the token can see, read by `since` (last update) |
| `pull_requests` | `id` | `updated_at` | Same, for pull requests, with merged and merged_at |
| `releases` | `id` |  | Releases of each repository |

Issues and pull requests are read again from an hour before the newest update saved; the other streams are read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
