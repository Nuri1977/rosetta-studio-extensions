# Inlet source: Mattermost

Reads the users, teams and public channels of a [Mattermost](https://mattermost.com) server (cloud or your own) into a warehouse, through the Mattermost REST API v4 (`<server>/api/v4`), with a personal access token. Messages are not read.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mattermost's API documentation, in the shape it documents. This source has **not been run against a real Mattermost account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mattermost-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mattermost**, and fill in the form.

## Signing in

1. **Server URL**: the address you open Mattermost at, such as `https://chat.example.com`.
2. **Personal access token**: in Mattermost, **Profile → Security → Personal Access Tokens**, create a token (a system admin may have to switch personal access tokens on first). It is sent as `Authorization: Bearer <token>`.

**Test source** reads the signed-in user (`GET /api/v4/users/me`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server URL | required | The address of the Mattermost server, such as https://chat.example.com. |
| Personal access token | required | Kept in Studio's keystore. In Mattermost, Profile → Security → Personal Access Tokens: create a token (an admin may have to allow tokens first). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Every user the token can see; `delete_at` is set for deactivated users |
| `teams` | `id` |  | Every team the token can see |
| `channels` | `id` |  | The public channels of each team, with message counts and last post time; `delete_at` is set for archived channels |

Pages come 200 records at a time, from page 0 until a short page. Every stream is read whole on each sync. Times come in milliseconds and are written as time stamps; a `delete_at` of 0 is written as empty. Private channels, direct messages and posts are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
