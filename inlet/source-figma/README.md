# Inlet source: Figma

Reads the projects, files, version history, comments and published library components of one or more [Figma](https://www.figma.com) teams into a warehouse, through Figma's REST API (`https://api.figma.com`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Figma's API documentation, in the shape it documents. This source has **not been run against a real Figma account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-figma-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Figma**, and fill in the form.

## Signing in

1. **Personal access token**: in Figma, **Settings → Security → Personal access tokens**. Give it read access to file content, file versions, comments, projects and team library content. It is sent in the `X-Figma-Token` header.
2. **Team IDs**: the number after `/team/` in a team page's address; several are separated by commas.

**Test source** reads your own Figma profile. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. In Figma, Settings → Security → Personal access tokens. Give it read access to files, file versions, comments, projects and team library content. |
| Team IDs | required | One or more team IDs, separated by commas. A team ID is the number after /team/ in the address of a team page. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Projects of each team |
| `files` | `key` |  | Files of each project, with when they last changed |
| `file_versions` | `file_key`, `id` |  | Version history of each file, 30 a page |
| `comments` | `id` |  | Comments on each file, with replies and resolved time |
| `components` | `key` |  | Published components in each team library, 30 a page |

The API has no filter for what changed, so every stream is read whole on each sync. Files and comments of a big team mean one request per file.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
