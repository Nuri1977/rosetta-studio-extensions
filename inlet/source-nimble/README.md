# Inlet source: Nimble

Reads the people and companies of a [Nimble](https://www.nimble.com) CRM account into a warehouse, through the Nimble API (`https://api.nimble.com/api/v1`), with an API token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Nimble's API documentation, in the shape it documents. This source has **not been run against a real Nimble account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nimble-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Nimble**, and fill in the form.

## Signing in

1. **API key**: in Nimble, **Settings → API Token**, generate a token (an account admin can). It is sent as `Authorization: Bearer <token>`.

**Test source** lists one contact (`GET /api/v1/contacts`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Nimble, Settings → API Token: generate a token (admins only). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `people` | `id` |  | Every person: first name, last name, title, company, first email and phone, owner, tags, and every field whole in `fields` |
| `companies` | `id` |  | Every company: name, web address, first email and phone, owner, tags, and every field whole in `fields` |

Pages come 100 contacts at a time until the last page in `meta.pages`. Every stream is read whole on each sync. Only the first value of a field with several (emails, phones) gets its own column. Deals, notes and activities are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
