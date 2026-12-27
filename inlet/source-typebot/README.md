# Inlet source: Typebot

Reads the workspaces, typebots and chat results of a [Typebot](https://typebot.io) account into a warehouse, through Typebot's REST API (`/api/v1`). It works with typebot.io and with your own Typebot server.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Typebot's API documentation, in the shape it documents. This source has **not been run against a real Typebot account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-typebot-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Typebot**, and fill in the form.

## Signing in

**Typebot address**: `https://app.typebot.io`, or the builder address of your own server.

**API token**: in Typebot, open **Settings & Members → My account → API tokens** and make a token. It reads every workspace the user belongs to.

**Results from**: the first sync reads results started on or after this day; leave it empty for all.

**Test source** lists your workspaces. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Typebot address | `https://app.typebot.io` | https://app.typebot.io, or the builder address of your own Typebot server. |
| API token | required | Kept in Studio's keystore. A token from Settings & Members, My account, API tokens. |
| Results from | none | The first sync reads results started on or after this day. Leave empty for all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `workspaces` | `id` |  | The workspaces the user belongs to |
| `typebots` | `id` |  | Typebots in each workspace |
| `results` | `id` | `created_at` | Chat results of each typebot, with answers and variables kept whole |

Typebot gives results newest first, 100 at a time with a cursor, and has no changed-since filter. Each sync reads back to the newest result it saved, plus one day, and stops there; a result that is finished more than a day after it started keeps the state it had when it was read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
