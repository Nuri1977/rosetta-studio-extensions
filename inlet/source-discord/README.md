# Inlet source: Discord

Reads the servers (guilds) a [Discord](https://discord.com) bot is in, with their channels, roles, members and scheduled events, into a warehouse, through the Discord HTTP API (v10).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Discord's API documentation, in the shape it documents. This source has **not been run against a real Discord account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-discord-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Discord**, and fill in the form.

## Signing in

**Bot token**: in the [Discord Developer Portal](https://discord.com/developers/applications), open your application → **Bot** → **Reset Token**. Add the bot to each server you want read (OAuth2 → URL Generator, scope `bot`). Reading members needs **Server Members Intent** switched on on the Bot page.

**Test source** reads the bot's own user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Bot token | required | Kept in Studio's keystore. In the Discord Developer Portal, your application → Bot → Reset Token. Add the bot to your server first; reading members needs the Server Members Intent switched on on the same page. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `guilds` | `id` |  | Servers the bot is in, with approximate member and online counts |
| `channels` | `id` |  | Channels of each server (text, voice, categories, forums) |
| `roles` | `id` |  | Roles of each server, with their permission bits as text |
| `members` | `guild_id`, `user_id` |  | Members of each server, with their roles and join time |
| `scheduled_events` | `id` |  | Scheduled events of each server, with how many are interested |

The API has no changed-since filter, so every stream is read whole on each sync. Messages are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
