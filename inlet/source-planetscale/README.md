# Inlet source: PlanetScale

Reads the organizations, databases, branches, deploy requests and backups of a [PlanetScale](https://planetscale.com) organization into a warehouse, through the PlanetScale API (`api.planetscale.com/v1`). It reads the API's metadata about your databases, not the data inside them; use the MySQL or Postgres source for that.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from PlanetScale's API documentation, in the shape it documents. This source has **not been run against a real PlanetScale account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-planetscale-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → PlanetScale**, and fill in the form.

## Signing in

**Service token ID** and **Service token**: in PlanetScale, organization **Settings → Service tokens → New service token**. Give the token read access (`read_databases`, `read_branches`, `read_deploy_requests`, `read_backups`) on the databases to read. The token is shown once.

**Organization**: the organization name, as in `app.planetscale.com/<organization>`.

**Test source** reads the organization. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Service token ID | required | In PlanetScale, organization Settings → Service tokens → New service token: the ID shown with it. |
| Service token | required | Kept in Studio's keystore. The service token itself (shown once). Give it read_databases, read_branches, read_deploy_requests and read_backups access on the databases to read. |
| Organization | required | The organization name, as in app.planetscale.com/<organization>. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `id` |  | Organizations the token can see |
| `databases` | `id` |  | Databases, with engine kind, state and region |
| `branches` | `id` |  | Branches of every database |
| `deploy_requests` | `id` |  | Deploy requests of every database |
| `backups` | `id` |  | Backups of every branch |

The API has no changed-since filter on these lists, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
