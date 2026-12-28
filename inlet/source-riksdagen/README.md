# Inlet source: Riksdagen open data

Reads public data from the [Riksdag](https://data.riksdagen.se/)'s open data API (the Swedish Parliament) into a warehouse: documents such as motions, government bills and committee reports, every member past and present, and the speeches of a parliamentary year.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the Riksdag's API documentation, in the shape it documents. This source has **not been run against a real the Riksdag account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-riksdagen-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Riksdagen open data**, and fill in the form.

## Signing in

Nothing: the open data API is public and needs no key.

**Test source** asks for one document.

## Settings

| Field | Default | Notes |
|---|---|---|
| Document types | `mot,prop,bet` | Document type codes, separated by commas, such as mot (motions), prop (government bills), bet (committee reports) or ip (interpellations). Empty reads every type. |
| Start date | none | Read documents dated from this day on. Empty starts 30 days ago. |
| Session | `2025/26` | The parliamentary year (riksmöte) to read speeches of, such as 2025/26. Empty leaves the speeches stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `documents` | `dok_id` | `date` | One row per document of a chosen type: session, number, type, title, day, body and link |
| `members` | `member_id` |  | One row per member: name, birth year, gender, party, constituency and status |
| `speeches` | `speech_id` |  | One row per speech of the chosen session: speaker, party, day, section heading and whether it is a reply |

documents asks, per type, for documents dated from the saved day on, so the last day is read again on each sync and replaced under the key. members and speeches are read whole on each sync. Names and labels are in Swedish; times come without a time zone and are kept as if they were UTC.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
