# Inlet source: Mealie

Reads a [Mealie](https://mealie.io) recipe server into a warehouse: recipes with their categories, tags and tools, the recipe timeline (made, commented, edited), and the foods and units of its ingredients, through the Mealie REST API (`<server>/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mealie's API documentation, in the shape it documents. This source has **not been run against a real Mealie account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mealie-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mealie**, and fill in the form.

## Signing in

**API token**: in Mealie, open your profile → **Manage Your API Tokens**, give the token a name and **Generate**. It is sent as `Authorization: Bearer <token>` and reads what that user can see.

**Server** is the address of your Mealie, with or without `/api`.

**Test source** reads your user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Mealie, your profile → Manage Your API Tokens → Generate. |
| Server | required | The address of your Mealie, such as https://mealie.example.com. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `recipes` | `id` |  | Recipe summaries, with categories, tags and tools as JSON |
| `timeline_events` | `id` |  | The recipe timeline: made, comments, edits |
| `categories` | `id` |  | Recipe categories |
| `tags` | `id` |  | Recipe tags |
| `tools` | `id` |  | Kitchen tools |
| `foods` | `id` |  | Ingredient foods |
| `units` | `id` |  | Ingredient units |

Every stream is read whole on each sync, 100 at a time with `page` and `perPage`. The recipes stream holds each recipe's summary; ingredients and steps are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
