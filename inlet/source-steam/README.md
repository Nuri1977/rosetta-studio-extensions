# Inlet source: Steam Web API

Reads public Steam data from Valve's [Steam Web API](https://partner.steamgames.com/doc/webapi_overview) into a warehouse: the Steam store's list of apps with when each last changed (with a Web API key), and for the apps you choose, their news items, how many players are in them right now, and the share of players who have each achievement.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Valve's API documentation, in the shape it documents. This source has **not been run against a real Valve account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-steam-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Steam Web API**, and fill in the form.

## Signing in

News, player counts and achievement rates need no key. The apps stream needs a Steam Web API key from [steamcommunity.com/dev/apikey](https://steamcommunity.com/dev/apikey); without one that stream is left out.

**Test source** asks for the Steam server's time.

## Settings

| Field | Default | Notes |
|---|---|---|
| Apps | `440,570` | Steam app ids, separated by commas, such as 440 (Team Fortress 2), to read news, player counts and achievement rates of. Empty leaves those streams out. |
| Web API key | none | Kept in Studio's keystore. Optional. A Steam Web API key from steamcommunity.com/dev/apikey. Only the apps stream needs it; empty leaves that stream out. |
| Include DLC | `false` | On lists downloadable content in the apps stream as well as games. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `apps` | `app_id` | `last_modified` | One row per store app: id, name, when the store page last changed and the price change number (only with a key) |
| `news` | `gid` | `date` | One row per news item of the chosen apps: title, link, author, text, feed, posted time and tags |
| `player_counts` | `app_id`, `read_at` |  | One row per chosen app and read: how many players were in the app when read |
| `achievement_rates` | `app_id`, `name` |  | One row per chosen app and achievement: the share of players who have it, in percent |

apps asks only for apps changed since the saved time and pages after the last app id. news reads each app's latest 100 items and keeps the new ones. player_counts adds one row per app on each sync, so syncing on a schedule builds a history. An app id Steam does not know gives no player count, and Steam refuses its news request, which stops the sync; check each id on the app's store page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
