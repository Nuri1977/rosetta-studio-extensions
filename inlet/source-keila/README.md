# Inlet source: Keila

Reads the contacts, campaigns, segments, forms and senders of a [Keila](https://www.keila.io/) newsletter project into a warehouse, through Keila's API, on Keila Cloud or your own server.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Keila's API documentation, in the shape it documents. This source has **not been run against a real Keila account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-keila-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Keila**, and fill in the form.

## Signing in

**Keila address**: `https://app.keila.io` for Keila Cloud, or the address of your own Keila server.

**API key**: open the project in Keila → **API Keys** → **Create API key**. A key belongs to one project, so the source reads that project.

**Test source** lists the senders. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Keila address | `https://app.keila.io` | https://app.keila.io for Keila Cloud, or the address of your own Keila server. |
| API key | required | Kept in Studio's keystore. An API key of the project to read: in Keila, open the project → API Keys → Create API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Contacts, with their custom data |
| `campaigns` | `id` |  | Campaigns (type is markdown, text, block or mjml) |
| `segments` | `id` |  | Segments, with their filter |
| `forms` | `id` |  | Signup forms |
| `senders` | `id` |  | Senders |

Every stream is read whole each sync; contacts 100 a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
