# Inlet source: Flarum

Reads the discussions, posts, users and tags of a [Flarum](https://flarum.org) forum into a warehouse, through its JSON:API (`<your forum>/api`). The tags stream needs the Tags extension, which most forums have.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Flarum's API documentation, in the shape it documents. This source has **not been run against a real Flarum account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-flarum-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Flarum**, and fill in the form.

## Signing in

1. **Forum address**: the address of the forum, such as `https://forum.example.com`.
2. **API key** and **User ID**: Flarum keeps API keys in its database table `api_keys` and has no screen for them, so the forum's admin adds a row with a long random key. The key acts as the user whose ID you give (1 is usually the first admin) and is sent as `Authorization: Token <key>; userId=<id>`. A user's access token works too; then leave **User ID** empty.

The user must be allowed to view the user list. **Test source** lists one user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Forum address | required | The address of the forum, such as https://forum.example.com. |
| API key | required | Kept in Studio's keystore. An API key from the forum's api_keys table (Flarum has no screen for it), or a user's access token. |
| User ID | none | For an API key, the ID of the user it acts as (1 is usually the first admin). Leave empty for an access token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `discussions` | `id` |  | 50 a page, oldest first; `tag_ids` lists its tags |
| `posts` | `id` |  | Posts with their HTML, 50 a page |
| `users` | `id` |  | Email only when the user may see it |
| `tags` | `id` |  | Needs the Tags extension |

Flarum's API has no filter for changed records, so every stream is read whole each time. Hidden posts and discussions are read only when the user may see them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
