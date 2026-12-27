# Inlet source: MediaWiki

Reads the recent changes, log events, pages, categories and users of a [MediaWiki](https://www.mediawiki.org) wiki into a warehouse, through its Action API (`api.php`). It works with your own wiki or any public one. It reads page lists and edit metadata, not page text.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from MediaWiki's API documentation, in the shape it documents. This source has **not been run against a real MediaWiki account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mediawiki-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → MediaWiki**, and fill in the form.

## Signing in

**API address**: the address of the wiki's `api.php`, such as `https://wiki.example.com/w/api.php`; the wiki's **Special:Version** page shows it under Entry point URLs. Studio must be able to reach it.

**Access token**: only for a private wiki. Make an owner-only OAuth 2 consumer at **Special:OAuthConsumerRegistration** (the OAuth extension must be installed) and paste its access token; it is sent as a Bearer token. Leave it empty for a public wiki.

**Test source** reads the wiki's site info. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API address | required | The address of the wiki's api.php, such as https://wiki.example.com/w/api.php (the wiki's Special:Version page lists it). |
| Access token | none | Kept in Studio's keystore. For a private wiki: an OAuth 2 owner-only consumer's access token, from Special:OAuthConsumerRegistration. Leave empty for a public wiki. |
| Namespace | `0` | The namespace whose pages are listed (0 is articles). |
| Changes from | none | The first sync reads recent changes and log events on or after this day. Leave empty for all the wiki keeps (recent changes go back 30 days on most wikis). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `recent_changes` | `rcid` | `timestamp` | Edits, new pages and log actions, oldest first, from the wiki's recent changes |
| `log_events` | `logid` | `timestamp` | Log entries (uploads, deletions, blocks, new users and more) |
| `pages` | `pageid` |  | Every page in the chosen namespace |
| `categories` | `category` |  | Categories, with how many pages, files and subcategories each has |
| `users` | `userid` |  | Registered users with their edit count and groups |

Lists page with continue tokens, 500 at a time. Recent changes and log events are read oldest first from the time of the last one saved; MediaWiki keeps recent changes for 30 days on most wikis, so sync at least that often. Pages, categories and users are read whole on each sync. MediaWiki can answer an error with HTTP 200; Test source shows it.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
