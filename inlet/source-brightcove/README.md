# Inlet source: Brightcove

Reads the videos, playlists, folders, players and daily video analytics of a [Brightcove](https://www.brightcove.com/) Video Cloud account into a warehouse, through its CMS, Player Management and Analytics APIs.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Brightcove's API documentation, in the shape it documents. This source has **not been run against a real Brightcove account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-brightcove-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Brightcove**, and fill in the form.

## Signing in

**Client credentials**: in Brightcove Studio, open **Admin**, then **API Authentication**, and register an application with read permissions for CMS (videos, playlists, folders), Players and Analytics. The client ID and secret are traded at oauth.brightcove.com for a short-lived access token, which is renewed when it runs out.

**Test source** counts the videos. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Account ID | required | The Video Cloud account ID (Studio, Admin, Account Information). |
| Client ID | required | The client ID of API credentials (Studio, Admin, API Authentication) with read permissions for CMS (videos, playlists, folders), Players and Analytics. |
| Client secret | required | Kept in Studio's keystore. The client secret of those credentials. Traded for an access token at oauth.brightcove.com. |
| Start date | none | Read daily analytics from this day on (YYYY-MM-DD). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `videos` | `id` |  | Videos with state, duration, folder, tags, custom fields and times |
| `playlists` | `id` |  | Playlists, manual or smart, with their video IDs or search |
| `folders` | `id` |  | Folders with their video counts |
| `players` | `id` |  | Players with their address, embed count and published version |
| `video_analytics_daily` | `date`, `video` | `date` | Views, impressions, play rate, engagement and seconds viewed per video per day |

Without a start date the first sync reads the last 30 days of analytics; after that it reads again from three days before the last day read, as Brightcove's figures settle. The other streams are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
