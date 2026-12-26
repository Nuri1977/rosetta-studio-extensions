# Inlet source: Phrase Strings

Reads the projects of a [Phrase Strings](https://phrase.com) account, with their locales, keys, translations and jobs, into a warehouse, through the Phrase Strings API v2 (`https://api.phrase.com/v2`, or `https://api.us.app.phrase.com/v2` for the US data center).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Phrase's API documentation, in the shape it documents. This source has **not been run against a real Phrase account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-phrase-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Phrase Strings**, and fill in the form.

## Signing in

1. **Access token**: in Phrase Strings, **Settings → Profile → Access tokens**, with the read scope. It is sent as `Authorization: token …`, with a `User-Agent` header that the API asks for.
2. **Data center**: `eu` (the default) or `us`.

**Test source** reads your own Phrase profile. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access token | required | Kept in Studio's keystore. In Phrase Strings, Settings → Profile → Access tokens. The read scope is enough. |
| Data center | `eu` | eu for api.phrase.com, us for api.us.app.phrase.com. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Every project the token can see |
| `locales` | `id` |  | Locales of each project |
| `keys` | `id` |  | Translation keys of each project, 100 a page |
| `translations` | `id` |  | Translations of each project, with their key and locale |
| `jobs` | `id` |  | Jobs of each project |

The API has no filter for what changed that every list shares, so every stream is read whole on each sync. Translations of a big project mean many pages.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
