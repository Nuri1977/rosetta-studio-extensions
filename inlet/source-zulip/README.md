# Inlet source: Zulip

Reads the users, channels, user groups and public channel messages of a [Zulip](https://zulip.com) organization into a warehouse, through its REST API (`<your Zulip>/api/v1`). It works with Zulip Cloud and self-hosted Zulip.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Zulip's API documentation, in the shape it documents. This source has **not been run against a real Zulip account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-zulip-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Zulip**, and fill in the form.

## Signing in

**Zulip address**: the address of your organization, such as `https://acme.zulipchat.com`.

**Email** and **API key**: a user's key from **Personal settings → Account & privacy → API key**, or a generic bot's from **Personal settings → Bots**. They are sent with HTTP Basic sign-in.

**Test source** reads the signed-in user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Zulip address | required | The address of your organization, such as https://acme.zulipchat.com. |
| Email | required | The email of the user or bot the API key belongs to. |
| API key | required | Kept in Studio's keystore. Personal settings → Account & privacy → API key, or the key of a generic bot (Personal settings → Bots). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `user_id` |  | Users and bots, with role and whether they are active |
| `channels` | `stream_id` |  | Channels the user can see (Zulip's API calls them streams) |
| `user_groups` | `id` |  | User groups and their member ids |
| `messages` | `id` | `id` | Messages in public channels, with channel, topic and reactions |

Messages are read oldest first, 1,000 at a time after the last message id seen (`anchor`, `include_anchor=false`), until `found_newest`; later syncs start after the saved id, so edits to older messages are not seen. Only public channels are read (`narrow` streams:public); direct messages and private channels are left out. Message content is the raw Markdown.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
