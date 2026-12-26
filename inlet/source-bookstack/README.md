# Inlet source: BookStack

Reads the shelves, books, chapters, pages and attachment records of a [BookStack](https://www.bookstackapp.com) wiki into a warehouse, through its REST API (`<your BookStack>/api`). Page text is not read, only each page's details.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BookStack's API documentation, in the shape it documents. This source has **not been run against a real BookStack account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bookstack-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BookStack**, and fill in the form.

## Signing in

1. **BookStack address**: the address you open BookStack at, such as `https://wiki.example.com`.
2. **Token ID and secret**: in BookStack, your profile → **Edit profile → API Tokens → Create Token**. Your role needs the **Access System API** permission, and the source sees only what your user can see. They are sent as `Authorization: Token <id>:<secret>`.

**Test source** counts the books. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| BookStack address | required | The address of your BookStack, such as https://wiki.example.com. |
| Token ID | required | In BookStack, your profile → Edit profile → API Tokens → Create Token. Your role needs the Access System API permission. |
| Token secret | required | Kept in Studio's keystore. The secret shown once beside the token ID. |
| Start date | none | Only read content changed on or after this day. Leave empty to read everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `shelves` | `id` |  | 500 a page |
| `books` | `id` |  | 500 a page |
| `chapters` | `id` |  | 500 a page |
| `pages` | `id` |  | Page details, without the page text |
| `attachments` | `id` |  | Files and links attached to pages |

Every stream is read in pages of 500 with `filter[updated_at:gte]`, so a later sync reads only what changed since the last one. Deleted content is not seen.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
