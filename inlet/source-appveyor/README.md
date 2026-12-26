# Inlet source: AppVeyor

Reads the projects of an [AppVeyor](https://www.appveyor.com) CI account and each project's build history, with its jobs, into a warehouse, through the AppVeyor REST API (`https://ci.appveyor.com/api`). It also works with AppVeyor Server.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from AppVeyor's API documentation, in the shape it documents. This source has **not been run against a real AppVeyor account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-appveyor-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → AppVeyor**, and fill in the form.

## Signing in

1. **API token**: in AppVeyor, your account menu → **My Profile → API Keys**. It is sent as `Authorization: Bearer …`.
2. **Account name**: only with a user-level (v2) key, which can see several accounts; the account name as in `ci.appveyor.com/project/<account>/<project>`. An account-level key needs none.
3. **Server**: `https://ci.appveyor.com`, or your AppVeyor Server's address.

**Test source** lists the projects. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In AppVeyor, your account menu → My Profile → API Keys. Copy the bearer token. |
| Account name | none | Needed with a user-level (v2) key that can see several accounts: the account name, as in ci.appveyor.com/project/<account>/<project>. Leave empty for an account-level key. |
| Server | `https://ci.appveyor.com` | https://ci.appveyor.com, or the address of your AppVeyor Server. |
| Start date | none | The first sync reads builds started on or after this day. Leave empty to read the whole history. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `project_id` |  | Every project of the account |
| `builds` | `build_id` | `created` | Each project's builds, newest first, 100 a page, with jobs as JSON |

Build history has no changed-since filter, so a later sync pages back from the newest build until it passes the last saved build time, less one day so that builds which were still running get read again when they finish.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
