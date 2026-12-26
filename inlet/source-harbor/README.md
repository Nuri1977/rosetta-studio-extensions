# Inlet source: Harbor

Reads the projects, repositories, artifacts and audit log of a [Harbor](https://goharbor.io) container registry into a warehouse, through its API v2.0 (`<your Harbor>/api/v2.0`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Harbor's API documentation, in the shape it documents. This source has **not been run against a real Harbor account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-harbor-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Harbor**, and fill in the form.

## Signing in

1. **Harbor address**: the address you open Harbor at, such as `https://harbor.example.com`.
2. **User name** and **Password or secret**: a Harbor user and its password (with single sign-on, its CLI secret from **User Profile**), or a robot account such as `robot$reader` and its secret. They are sent with basic auth, and the source sees the projects that account can see; the audit log needs a project or system admin.

**Test source** lists one project. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Harbor address | required | The address you open Harbor at, such as https://harbor.example.com. |
| User name | required | A Harbor user, or a robot account such as robot$reader. |
| Password or secret | required | Kept in Studio's keystore. The user's password (or CLI secret with single sign-on), or the robot account's secret. |
| Start date | none | The first sync reads audit log entries from this day on. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `project_id` |  | `public` is from the project's metadata |
| `repositories` | `id` |  | Every repository the account can see |
| `artifacts` | `id` |  | Read for each repository that has artifacts; `tags` lists its tags |
| `audit_logs` | `id` | `op_time` | Read on `op_time`, oldest first |

Projects, repositories and artifacts are read whole each time; audit log entries from the newest time read on. Harbor 2.13 and later keep a newer audit log as well, which this source does not read yet.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
