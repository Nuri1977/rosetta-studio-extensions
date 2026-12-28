# Inlet source: Scryfall

Reads public Magic: The Gathering data from the [Scryfall](https://scryfall.com/docs/api) API into a warehouse: the cards that match a search you write (with their rules text, legalities and the day's prices), every set, the card symbols and the list of Scryfall's bulk data files. Card images are left out; each card keeps its Scryfall link.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Scryfall's API documentation, in the shape it documents. This source has **not been run against a real Scryfall account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-scryfall-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Scryfall**, and fill in the form.

## Signing in

Nothing: the API is public and needs no key.

**Test source** asks for one set.

## Settings

| Field | Default | Notes |
|---|---|---|
| Card search | `game:paper` | A Scryfall search, such as set:dsk, c:red t:dragon or game:paper. Cards are read newest release day first from the saved day on. Empty leaves the cards stream out. |
| Start date | none | Read cards released from this day on. Empty starts 90 days ago; an early day such as 1993-08-01 reads every card that matches, 175 a page. |
| One row per | `prints` | cards keeps one printing of each card, art one per artwork, prints every printing. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `cards` | `id` | `released_at` | One row per card printing that matches the search: names, set, rarity, mana cost, type, rules text, colors, legalities, artist and prices |
| `sets` | `id` |  | One row per set: code, name, type, release day, card count and parent set |
| `symbols` | `symbol` |  | One row per card symbol: its text, English name, mana value and colors |
| `bulk_data` | `id` |  | One row per bulk data file: type, name, size, when it was updated and download link |

cards searches from the saved release day on, oldest first, 175 cards a page, so prices of older cards are only refreshed by a full refresh. A search with no new cards answers 404, which is read as empty.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
