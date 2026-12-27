# Inlet source: NodeBB

Reads the categories, topics, posts, users, groups and tags of a [NodeBB](https://nodebb.org) forum into a warehouse, through the forum's read API (`/api`). NodeBB runs on your own server (or NodeBB's hosting), so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NodeBB's API documentation, in the shape it documents. This source has **not been run against a real NodeBB account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nodebb-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NodeBB**, and fill in the form.

## Signing in

**Forum address**: the address of your forum, such as `https://forum.example.com`.

**API token**: in the admin panel, **Settings** → **API Access** → **Create Token**, tied to a user (an administrator sees the most). It is sent as a bearer token and kept in Studio's keystore. The token sees what its user sees.

**Test source** makes a signed-in ping of the write API (`POST /api/v3/ping`).

## Settings

| Field | Default | Notes |
|---|---|---|
| Forum address | required | The address of your NodeBB forum, such as https://forum.example.com. |
| API token | required | Kept in Studio's keystore. A token from the admin panel: Settings → API Access → Create Token (a user token, or a master token with a user ID). |
| Start date | none | Read posts from this date on the first sync, such as 2026-01-01. Leave empty for every post. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `categories` | `cid` |  | Top-level categories, with their sub-categories in children |
| `topics` | `tid` |  | Every topic, newest reply first |
| `posts` | `pid` | `timestamp` | The posts of each topic with new replies |
| `users` | `uid` |  | Users |
| `groups` | `slug` |  | Groups |
| `tags` | `value` |  | Tags and how many topics use them |

Posts are read only for topics with a reply since the newest post the last sync saw; an edit to an old post in a quiet topic is not read again. The other streams are read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
