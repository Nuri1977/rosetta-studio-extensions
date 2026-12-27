# Inlet source: ButterCMS

Reads the blog posts, authors, categories, tags and pages of a [ButterCMS](https://buttercms.com) account into a warehouse, through its content API (`https://api.buttercms.com/v2`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ButterCMS's API documentation, in the shape it documents. This source has **not been run against a real ButterCMS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-buttercms-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ButterCMS**, and fill in the form.

## Signing in

**Read API token**: ButterCMS → **Settings → API Tokens → Read API Token**. It is sent as the `auth_token` query parameter, which is how the API takes it.

**Page types**: the keys of the page types to read, separated by commas. `*` reads pages without a page type.

**Include drafts**: also reads drafts (`preview=1`).

**Test source** reads one post. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Read API token | required | Kept in Studio's keystore. ButterCMS → Settings → API Tokens → Read API Token. |
| Page types | `*` | Page type keys to read, separated by commas. * reads pages that have no page type. Leave empty for *. |
| Include drafts | `false` | Also read draft posts and pages (preview mode). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `posts` | `slug` |  | Blog posts without their body, with author, categories and tags |
| `authors` | `slug` |  | Authors |
| `categories` | `slug` |  | Blog categories |
| `tags` | `slug` |  | Blog tags |
| `pages` | `page_type`, `slug` |  | Pages of each chosen page type, with their fields as JSON |

Posts and pages are read 100 at a time until `meta.next_page` is empty. Every stream is a full refresh, as the API has no changed-since filter. Post bodies are left out (`exclude_body=true`) to keep rows small.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
