# Inlet source: Yousign

Reads the signature requests, their signers, contacts, users, workspaces and templates of a [Yousign](https://yousign.com) organization into a warehouse, through Yousign's API v3. It only reads: it never sends, cancels or signs anything.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Yousign's API documentation, in the shape it documents. This source has **not been run against a real Yousign account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-yousign-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Yousign**, and fill in the form.

## Signing in

**API key**: an API key from the Yousign app, **Developers → API keys**. It is sent as a bearer token.

**Sandbox**: switch it on for a sandbox key; the source then reads `api-sandbox.yousign.app` instead of `api.yousign.app`.

**Test source** checks the key by reading one user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from the Yousign app, Developers → API keys. A sandbox key only works with Sandbox switched on. |
| Sandbox | `false` | Read Yousign's sandbox (api-sandbox.yousign.app) instead of production. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `signature_requests` | `id` |  | Every signature request, with its status, documents and signers as JSON |
| `signature_request_signers` | `signature_request_id`, `id` |  | One row per signer of each request, with the signer's status |
| `contacts` | `id` |  | Saved contacts |
| `users` | `id` |  | People in the organization and their workspaces |
| `workspaces` | `id` |  | Workspaces and their members |
| `templates` | `id` |  | Signature request templates |

Every stream is read whole on each sync; Yousign's lists have no updated-since filter.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
