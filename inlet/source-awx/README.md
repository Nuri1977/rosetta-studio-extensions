# Inlet source: AWX

Reads the organizations, inventories, hosts, projects, job templates and jobs of an [AWX](https://github.com/ansible/awx) server, the open source Ansible automation platform, into a warehouse, through its REST API (`/api/v2`). AWX runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from AWX's API documentation, in the shape it documents. This source has **not been run against a real AWX account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-awx-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → AWX**, and fill in the form.

## Signing in

**AWX address**: the address of your AWX server, such as `https://awx.example.com`. Studio must be able to reach it.

**Token**: in AWX, open your user, then **Tokens → Add**, and make a personal access token with **Read** scope. It reads what your user can see.

**Jobs from**: the first sync reads jobs changed on or after this day; leave it empty for all.

**Test source** reads `/api/v2/me/`. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| AWX address | required | The address of your AWX server, such as https://awx.example.com. |
| Token | required | Kept in Studio's keystore. A personal access token, made under your user, Tokens, with Read scope. |
| Jobs from | none | The first sync reads jobs changed on or after this day. Leave empty for all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `id` |  | Organizations |
| `inventories` | `id` |  | Inventories, with host and group counts |
| `hosts` | `id` |  | Hosts in every inventory |
| `projects` | `id` |  | Projects and their source control status |
| `job_templates` | `id` |  | Job templates and their last run |
| `jobs` | `id` | `modified` | Jobs, read again only when changed since the last sync |

AWX pages its lists with next links, 200 at a time. The `jobs` stream asks only for jobs modified since the last sync (`modified__gte`); the other lists are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
