# Inlet source: Nobel Prize

Reads the Nobel Prizes, the laureates of each prize with their share and motivation, and the details of every laureate (people and organizations) from the [Nobel Prize API](https://www.nobelprize.org/about/developer-zone-2/) into a warehouse.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the Nobel Prize's API documentation, in the shape it documents. This source has **not been run against a real the Nobel Prize account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nobel-prize-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Nobel Prize**, and fill in the form.

## Signing in

The Nobel Prize API is open and needs no account or key. **From year** and **Category** narrow what is read; empty reads every prize since 1901.

**Test source** reads one prize.

## Settings

| Field | Default | Notes |
|---|---|---|
| From year | none | Read prizes awarded from this year on. Empty reads every year since 1901. |
| Category | none | Only one prize category: che (chemistry), eco (economic sciences), lit (literature), pea (peace), phy (physics) or med (physiology or medicine). Empty reads all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `nobel_prizes` | `award_year`, `category_code` |  | One row per year and category, with the prize amount, the amount in today's money and the number of laureates |
| `prize_laureates` | `award_year`, `category_code`, `laureate_id` |  | Each laureate of each prize, with their share of the prize and the motivation |
| `laureates` | `id` |  | People and organizations awarded a prize, with birth, death or founding places and their prizes |

Every stream is read whole on each sync, 100 records a request; the whole history is about a thousand records. Some birth and death dates are years only, like 1901-00-00, so they are kept as text.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
