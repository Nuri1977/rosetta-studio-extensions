# Inlet source: Webex

Reads the spaces (rooms), teams, space memberships, meetings and recordings that a [Webex](https://www.webex.com) user or bot can see into a warehouse, through the Webex REST API (v1).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Webex's API documentation, in the shape it documents. This source has **not been run against a real Webex account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-webex-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Webex**, and fill in the form.

## Signing in

**Access token**: a bot token ([developer.webex.com](https://developer.webex.com) → **My Webex Apps** → **Create a Bot**), which sees the spaces the bot was added to, or the access token of a Webex integration. The personal token on developer.webex.com works for a quick try but lasts only 12 hours. Meetings and recordings need a user's token, not a bot's.

**Meetings since** (optional): where the first sync starts reading meetings and recordings.

**Test source** reads the signed-in user or bot. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access token | required | Kept in Studio's keystore. A bot token (developer.webex.com → My Webex Apps → Create a Bot), or the access token of a Webex integration. A personal token from developer.webex.com works for a quick try but lasts only 12 hours. Meetings and recordings need a user token. |
| Meetings since | none | The first sync reads meetings and recordings from this date (YYYY-MM-DD); later syncs read only new ones. Empty means the last 90 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `rooms` | `id` |  | Spaces the token can see, with their type (direct or group) and last activity |
| `teams` | `id` |  | Teams |
| `memberships` | `id` |  | Who is in each space, and who moderates it |
| `meetings` | `id` | `start` | Meeting instances that have started (past and in progress); later syncs read only new ones |
| `recordings` | `id` | `create_time` | Meeting recordings with length and size; later syncs read only new ones |

Spaces, teams and memberships are read whole on each sync. Messages are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
