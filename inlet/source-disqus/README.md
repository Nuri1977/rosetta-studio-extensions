# Inlet source: Disqus

Reads the posts (comments), threads, users and categories of a [Disqus](https://disqus.com/) forum into a warehouse, through its API 3.0.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Disqus's API documentation, in the shape it documents. This source has **not been run against a real Disqus account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-disqus-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Disqus**, and fill in the form.

## Signing in

**API key**: register an application at **disqus.com/api/applications** and copy its public **API key**. It is sent as the `api_key` query parameter.

**Forum**: the forum's short name, as in `your-forum.disqus.com`.

**Test source** reads the forum's details. The key is kept in Studio's keystore. Disqus answers for a public key only with what the forum shows in public; unapproved or spam posts may need a moderator's access token, which this source does not take yet.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. The public API key of a Disqus API application: disqus.com/api/applications. Sent as api_key. |
| Forum | required | The forum's short name, as in your-forum.disqus.com. |
| Start date | none | Read posts made since this day (YYYY-MM-DD). Empty for one year back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `posts` | `id` | `created_at` | Every comment, with its thread, author and moderation flags |
| `threads` | `id` |  | Every discussion thread (one per page that has comments) |
| `users` | `id` |  | People who commented on the forum |
| `categories` | `id` |  | The forum's categories |

Posts are read oldest first from the start date or the last saved one (`since`). Threads, users and categories are read whole each sync. Disqus times have no time zone and are read as UTC.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
