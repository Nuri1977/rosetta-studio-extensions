# Inlet source: Readwise

Reads your [Readwise](https://readwise.io) library into a warehouse: the books, articles and other sources you highlight, every highlight with its note and tags, and the documents saved in Readwise Reader, through the Readwise API (`https://readwise.io/api/v2`) and the Reader API (`/api/v3`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Readwise's API documentation, in the shape it documents. This source has **not been run against a real Readwise account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-readwise-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Readwise**, and fill in the form.

## Signing in

**Access token**: signed in to Readwise, open [readwise.io/access_token](https://readwise.io/access_token) and copy the token. It is sent as `Authorization: Token <token>` and reads your own library.

**Test source** counts your books. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access token | required | Kept in Studio's keystore. Get it at readwise.io/access_token while signed in to Readwise. |
| Start date | none | The first sync reads what changed on or after this day. Leave empty to read everything. |
| Read Reader documents | `true` | Also read the documents saved in Readwise Reader. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `books` | `id` | `updated` | Books, articles, tweets and other sources of highlights |
| `highlights` | `id` | `updated` | Every highlight, its note, color and tags |
| `documents` | `id` | `updated_at` | Documents saved in Reader, with where they are (new, later, archive) and reading progress (switch off with Read Reader documents) |

After the first sync only what changed since the last one is read (`updated__gt` for books and highlights, `updatedAfter` for Reader documents). Books and highlights come 1,000 a page through the `next` link; Reader documents through `nextPageCursor`. The Reader API allows about 20 requests a minute, so a large Reader library takes a while the first time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
