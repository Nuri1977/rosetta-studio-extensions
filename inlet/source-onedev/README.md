# Inlet source: OneDev

Reads the projects, issues, pull requests, builds and users of a [OneDev](https://onedev.io/) server into a warehouse, through its REST API (`/~api`). OneDev runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OneDev's API documentation, in the shape it documents. This source has **not been run against a real OneDev account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-onedev-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OneDev**, and fill in the form.

## Signing in

**OneDev address**: your server's address, such as `https://onedev.example.com`. Studio must be able to reach it.

**User name** and **access token**: the user's login name and a token from **My Profile → Access Tokens**, sent as basic sign-in. The source sees the projects, issues, pull requests and builds that user can see; the users stream needs an administrator.

**Issue query**: optional, a OneDev issue query such as `"State" is "Open"`, to read fewer issues.

**Test source** names the signed-in user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| OneDev address | required | The address of your OneDev server, such as https://onedev.example.com. |
| User name | required | The login name of the OneDev user the token belongs to. |
| Access token | required | Kept in Studio's keystore. An access token made under My Profile, Access Tokens. |
| Issue query | none | A OneDev issue query that limits the issues read, such as "State" is "Open". Leave empty for every issue. |
| Read users | `false` | Reads the users too. It needs an administrator. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Every project the user can see |
| `issues` | `id` |  | Issues of every project, or those the issue query finds |
| `pull_requests` | `id` |  | Pull requests of every project, with their status |
| `builds` | `id` |  | Builds (CI/CD runs), with their times |
| `users` | `id` |  | Users (only with Read users on) |

Every stream is read whole on each sync, 100 at a time; none has a cursor.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
