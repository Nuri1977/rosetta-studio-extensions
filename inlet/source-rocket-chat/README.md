# Inlet source: Rocket.Chat

Reads the public channels, their messages and the users of a [Rocket.Chat](https://www.rocket.chat) workspace into a warehouse, through its REST API (`<your Rocket.Chat>/api/v1`). Private groups and direct messages are not read.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Rocket.Chat's API documentation, in the shape it documents. This source has **not been run against a real Rocket.Chat account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rocket-chat-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Rocket.Chat**, and fill in the form.

## Signing in

1. **Rocket.Chat address**: the address of your workspace, such as `https://chat.example.com`.
2. **User ID** and **Personal access token**: in Rocket.Chat, your avatar → **Profile → Personal Access Tokens → Add**; Rocket.Chat shows the token and your user ID once. Your role needs the **Create Personal Access Tokens** permission, and listing users needs **View Other User Info**. They are sent in the `X-User-Id` and `X-Auth-Token` headers.

**Test source** shows your user name. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Rocket.Chat address | required | The address of your workspace, such as https://chat.example.com. |
| User ID | required | Shown when you make a personal access token. |
| Personal access token | required | Kept in Studio's keystore. In Rocket.Chat, your avatar → Profile → Personal Access Tokens → Add (your role needs the Create Personal Access Tokens permission). |
| Start date | none | The first sync reads messages from this day on. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `channels` | `id` |  | Public channels, 100 a page |
| `messages` | `id` | `ts` | Read for each channel that has messages, from the newest message read on |
| `users` | `id` |  | With the first email address |

Channels and users are read whole each time; messages from the newest `ts` read on, so an edit or a reaction to an older message is picked up only by a full refresh. A deleted message stays in the warehouse.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
