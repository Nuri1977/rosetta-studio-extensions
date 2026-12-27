# Inlet source: Tandoor Recipes

Reads the recipes, keywords, foods, units and cook log of a [Tandoor Recipes](https://tandoor.dev) space into a warehouse, through Tandoor's REST API (`/api`). It works with your own server and with the hosted one.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tandoor Recipes's API documentation, in the shape it documents. This source has **not been run against a real Tandoor Recipes account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tandoor-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tandoor Recipes**, and fill in the form.

## Signing in

**Server address**: the address you open Tandoor at, such as `http://192.168.1.10:8080`, or `https://app.tandoor.dev` for the hosted service. Studio must be able to reach it.

**API token**: in Tandoor, **Settings → API → New token**, with the `read` scope.

**Test source** reads one recipe. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open Tandoor at, such as http://192.168.1.10:8080 or https://app.tandoor.dev. |
| API token | required | Kept in Studio's keystore. In Tandoor, Settings → API → New token, with the read scope. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `recipes` | `id` |  | Recipes in the space, with keywords, times, servings and rating (the list view, without steps) |
| `keywords` | `id` |  | Keywords, with their place in the keyword tree |
| `foods` | `id` |  | Foods, with their shopping category |
| `units` | `id` |  | Units of measure |
| `cook_log` | `id` |  | Each time a recipe was cooked |

Every stream is read whole each time, 100 a page, following the API's next links.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
