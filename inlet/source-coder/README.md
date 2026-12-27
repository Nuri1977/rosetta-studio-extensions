# Inlet source: Coder

Reads the users, workspaces, templates, organizations and audit log of a [Coder](https://coder.com) deployment into a warehouse, through its REST API (`/api/v2`). Coder runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Coder's API documentation, in the shape it documents. This source has **not been run against a real Coder account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coder-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Coder**, and fill in the form.

## Signing in

**Coder address**: your deployment's address, such as `https://coder.example.com`. Studio must be able to reach it.

**API token**: make one with `coder tokens create` or under **Account → Tokens**; it is sent in the `Coder-Session-Token` header. A user with the **Owner** or **Auditor** role sees every user and workspace; others see only their own.

**Read the audit log** turns on the audit_logs stream, which needs a Premium licence.

**Test source** reads `/users/me`. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Coder address | required | The address of your Coder deployment, such as https://coder.example.com. |
| API token | required | Kept in Studio's keystore. A token made with coder tokens create, or under Account, Tokens. An Owner or Auditor role sees every user and workspace. |
| Read the audit log | `false` | Reads the audit log too. It needs a Premium licence and the Owner or Auditor role. |
| Audit log from | none | The first sync reads audit entries on or after this day. Leave empty for all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Every user the token can see |
| `workspaces` | `id` |  | Workspaces with their latest build's status |
| `templates` | `id` |  | Templates in every organization |
| `organizations` | `id` |  | Organizations |
| `audit_logs` | `id` | `time` | Audit log entries (only when Read the audit log is on) |

Users, workspaces and the audit log page with `limit` and `offset`, 100 at a time. The audit log is read again from the day of the last entry saved (Coder filters it by day), and entries older than that are dropped; the other streams are read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
