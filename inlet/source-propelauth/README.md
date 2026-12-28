# Inlet source: PropelAuth

Reads the users, organizations and organization members of a [PropelAuth](https://www.propelauth.com/) project into a warehouse, through its backend API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from PropelAuth's API documentation, in the shape it documents. This source has **not been run against a real PropelAuth account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-propelauth-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → PropelAuth**, and fill in the form.

## Signing in

**Auth URL** and **Backend API key**: in PropelAuth, **Backend Integration**, for the environment to read (test, staging or production each have their own). The key can change users too; this source only reads.

**Test source** lists one user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Auth URL | required | The Auth URL of the project and environment, such as https://123456.propelauthtest.com or https://auth.example.com (Backend Integration page). |
| Backend API key | required | Kept in Studio's keystore. A backend API key of the same environment: Backend Integration → Create API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `user_id` |  | Users, with their status, MFA flag and organizations |
| `organizations` | `org_id` |  | Organizations, with their SAML and domain settings |
| `org_members` | `org_id`, `user_id` |  | The members of each organization, with their role (one request per organization) |

Every stream is read whole on each sync (pages count up from 0), so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
