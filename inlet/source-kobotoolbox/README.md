# Inlet source: KoboToolbox

Reads the forms and other assets of a [KoboToolbox](https://www.kobotoolbox.org) account, and every submission to its deployed forms, into a warehouse, through the KoboToolbox API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from KoboToolbox's API documentation, in the shape it documents. This source has **not been run against a real KoboToolbox account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kobotoolbox-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → KoboToolbox**, and fill in the form.

## Signing in

1. **API token**: in KoboToolbox, **Account settings → Security → API key**. It is sent as `Authorization: Token …`.
2. **Server**: `https://kf.kobotoolbox.org` for the global server, `https://eu.kobotoolbox.org` for the EU server, or the address of your own server.

**Test source** reads your own KoboToolbox profile. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In KoboToolbox, Account settings → Security → API key. Display and copy it. |
| Server | `https://kf.kobotoolbox.org` | The KoboToolbox server your account is on: https://kf.kobotoolbox.org (global), https://eu.kobotoolbox.org (EU) or your own. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `assets` | `uid` |  | Forms, questions, blocks and templates, 100 a page |
| `submissions` | `asset_uid`, `id` |  | Submissions to each deployed form, 100 a page, with the whole answer kept in `data` |

The API has no filter for what changed that this source uses, so every stream is read whole on each sync. Answers differ from form to form, so each submission is kept whole as JSON in `data`, with its fixed fields as columns.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
