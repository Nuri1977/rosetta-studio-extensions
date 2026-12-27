# Inlet source: Bugcrowd

Reads the organizations, programs, targets and submissions (vulnerability reports) of a [Bugcrowd](https://www.bugcrowd.com/) customer account into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bugcrowd's API documentation, in the shape it documents. This source has **not been run against a real Bugcrowd account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bugcrowd-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bugcrowd**, and fill in the form.

## Signing in

**Token username** and **Token password**: the two halves of a Bugcrowd API token, made under your profile → **API credentials**. They are sent as `Authorization: Token username:password`, with the API version header `Bugcrowd-Version: 2025-02-25`. What is read follows the token's permissions.

**Test source** lists one program. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Token username | required | The username half of a Bugcrowd API token: in Bugcrowd, your profile → API credentials → Create credentials. |
| Token password | required | Kept in Studio's keystore. The password half of the same API token, shown once when it is made. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `id` |  | Organizations |
| `programs` | `id` |  | Programs, with their organization |
| `targets` | `id` |  | Targets in scope |
| `submissions` | `id` |  | Submissions, with their state, severity, VRT category, program and target (not the report text) |

Every stream is read whole on each sync, so pick full refresh with overwrite. Submission descriptions and attachments are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
