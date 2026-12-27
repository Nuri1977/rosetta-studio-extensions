# Inlet source: Outline

Reads the collections, documents, users, groups and shares of an [Outline](https://www.getoutline.com) knowledge base, cloud or self-hosted, into a warehouse, through the Outline API (`<your workspace>/api`). Documents come with their text in Markdown.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Outline's API documentation, in the shape it documents. This source has **not been run against a real Outline account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-outline-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Outline**, and fill in the form.

## Signing in

**Outline address**: your workspace address, such as `https://acme.getoutline.com`, or your own server's address. The default reaches Outline's cloud.

**API key**: in Outline, **Settings → API & Apps** (called **API Keys** in older versions) → **New API key**. The source reads what your user can see; an admin's key also sees every user and group.

Outline's API takes POST requests for every list; the source only reads. **Test source** reads your user and workspace. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Outline address | `https://app.getoutline.com` | Your workspace address, such as https://acme.getoutline.com, or your own server for a self-hosted Outline. |
| API key | required | Kept in Studio's keystore. In Outline, Settings → API & Apps (API Keys) → New API key. The key reads what your user can see. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `collections` | `id` |  | Collections |
| `documents` | `id` |  | Published documents, oldest first, with their Markdown text |
| `users` | `id` |  | Users of the workspace |
| `groups` | `id` |  | Groups |
| `shares` | `id` |  | Shared links to documents |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
