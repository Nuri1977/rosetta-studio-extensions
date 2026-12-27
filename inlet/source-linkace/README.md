# Inlet source: LinkAce

Reads the links, lists, tags and link notes of a [LinkAce](https://www.linkace.org) bookmark archive into a warehouse, through its REST API (`/api/v2`). LinkAce runs on your own server, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from LinkAce's API documentation, in the shape it documents. This source has **not been run against a real LinkAce account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-linkace-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → LinkAce**, and fill in the form.

## Signing in

**LinkAce address**: the address of your LinkAce server, such as `https://links.example.com`. LinkAce 2 or later is needed.

**API token**: in LinkAce, **User settings** → **API Tokens** → **Create token**. It is sent as a bearer token and kept in Studio's keystore. The token sees what its user sees.

**Test source** reads the first page of links.

## Settings

| Field | Default | Notes |
|---|---|---|
| LinkAce address | required | The address of your LinkAce server, such as https://links.example.com. |
| API token | required | Kept in Studio's keystore. An API token from User settings → API Tokens in LinkAce. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `links` | `id` |  | Every link, with its tags and lists |
| `lists` | `id` |  | Every list |
| `tags` | `id` |  | Every tag |
| `link_notes` | `id` |  | The notes on each link |

LinkAce's API has no change filter, so every stream is read whole on each sync; `link_notes` asks once per link.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
