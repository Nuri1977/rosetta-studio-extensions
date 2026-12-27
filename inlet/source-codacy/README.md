# Inlet source: Codacy

Reads the organizations, repositories, code quality analysis, issues, pull requests and people of a [Codacy](https://www.codacy.com/) organization into a warehouse, through the Codacy API v3.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Codacy's API documentation, in the shape it documents. This source has **not been run against a real Codacy account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-codacy-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Codacy**, and fill in the form.

## Signing in

**Account API token**: made under your Codacy account **→ Access management → Create API token**, and sent in the `api-token` header. It reads what your account can see.

**Git provider** and **Organization**: `gh`, `gl` or `bb`, and the organization's name there, as in `app.codacy.com/gh/<organization>`.

**Codacy address**: `https://app.codacy.com` unless you run Codacy Self-hosted.

**Test source** reads your Codacy user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Account API token | required | Kept in Studio's keystore. An account API token, from your Codacy account → Access management → Create API token. |
| Git provider | `gh` | Where the organization lives: gh (GitHub), gl (GitLab) or bb (Bitbucket). |
| Organization | required | The organization name on the Git provider, as in app.codacy.com/gh/<organization>. |
| Codacy address | `https://app.codacy.com` | https://app.codacy.com for Codacy Cloud, or the address of Codacy Self-hosted. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `identifier` |  | Organizations your account belongs to on the provider |
| `repositories` | `repository_id` |  | Repositories of the organization |
| `repository_analysis` | `repository_id` |  | Grade, issues, complexity, duplication and coverage of each repository's last analysis |
| `issues` | `repository`, `issue_id` |  | Open issues of each repository's main branch |
| `pull_requests` | `repository`, `number` |  | Pull requests of each repository, with their quality results |
| `people` | `email` |  | Members of the organization and their last sign-in |

Issues and pull requests are read for each repository of the organization, 100 a page, so a large organization takes a while. Every stream is read whole each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
