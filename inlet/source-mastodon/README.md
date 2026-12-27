# Inlet source: Mastodon

Reads your own [Mastodon](https://joinmastodon.org) account into a warehouse, on any server: your profile, your posts, who follows you and whom you follow, your favourites and bookmarks, notifications and lists, through the Mastodon REST API (`<server>/api/v1`). It only reads.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mastodon's API documentation, in the shape it documents. This source has **not been run against a real Mastodon account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mastodon-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mastodon**, and fill in the form.

## Signing in

**Access token**: on your server, **Preferences → Development → New application**, tick the `read` scope, save, open the application and copy **Your access token**. It is sent as `Authorization: Bearer <token>`.

**Server** is the address of your server, such as `https://mastodon.social`.

**Test source** reads your account. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access token | required | Kept in Studio's keystore. On your server, Preferences → Development → New application with the read scope, then copy Your access token. |
| Server | required | The address of your Mastodon server, such as https://mastodon.social. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `account` | `id` |  | Your own account, one row |
| `statuses` | `id` |  | Your posts and boosts |
| `followers` | `id` |  | Accounts that follow you |
| `following` | `id` |  | Accounts you follow |
| `favourites` | `id` |  | Posts you favourited |
| `bookmarks` | `id` |  | Posts you bookmarked |
| `notifications` | `id` |  | Your notifications, with the account and post they are about |
| `lists` | `id` |  | Your lists |

Every stream is read whole on each sync, following the `Link` header's next page. Servers keep notifications for a limited time, so older ones may be gone.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
