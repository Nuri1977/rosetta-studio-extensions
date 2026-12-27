# Inlet source: Phorge

Reads the Maniphest tasks, Differential revisions, projects, users and Diffusion repositories of a [Phorge](https://we.phorge.it) server into a warehouse, through its Conduit API (`/api`). It works the same with Phabricator, which Phorge continues. The server is your own, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Phorge's API documentation, in the shape it documents. This source has **not been run against a real Phorge account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-phorge-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Phorge**, and fill in the form.

## Signing in

**Phorge address**: the address of your Phorge or Phabricator server, such as `https://phorge.example.com`.

**Conduit API token**: in Phorge, your profile → **Settings** → **Conduit API Tokens** → **Generate Token**. It starts with `api-`, is sent in each request's form and kept in Studio's keystore. The token sees what its user sees; a bot user made for Studio is best.

**Test source** asks who the token belongs to.

## Settings

| Field | Default | Notes |
|---|---|---|
| Phorge address | required | The address of your Phorge or Phabricator server, such as https://phorge.example.com. |
| Conduit API token | required | Kept in Studio's keystore. A token from Settings → Conduit API Tokens, starting with api-. |
| Start date | none | Read tasks and revisions changed since this date on the first sync, such as 2026-01-01. Leave empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tasks` | `id` | `date_modified` | Maniphest tasks, with their status, priority and project PHIDs |
| `revisions` | `id` | `date_modified` | Differential revisions (code reviews) |
| `projects` | `id` |  | Every project and milestone |
| `users` | `id` |  | Every user, with their roles |
| `repositories` | `id` |  | Every Diffusion repository |

`tasks` and `revisions` read only what changed since a day before the last change read, through Conduit's `modifiedStart` constraint; the other streams are read whole on each sync. Conduit pages are read 100 records at a time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
