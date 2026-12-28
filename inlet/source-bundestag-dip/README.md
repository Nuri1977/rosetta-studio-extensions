# Inlet source: Bundestag DIP

Reads public parliamentary data from [DIP](https://dip.bundestag.de/%C3%BCber-dip/hilfe/api), the documentation system of the German Bundestag and Bundesrat, into a warehouse: proceedings (Vorgänge), printed papers (Drucksachen), plenary minutes (Plenarprotokolle) and persons. Full texts are left out; papers and minutes keep their PDF links.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the German Bundestag's API documentation, in the shape it documents. This source has **not been run against a real the German Bundestag account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bundestag-dip-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bundestag DIP**, and fill in the form.

## Signing in

A DIP API key, asked for free from the Bundestag (see the API page of dip.bundestag.de).

**Test source** asks for the proceedings of the 21st electoral term.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A DIP API key, asked for free from the Bundestag (dip.bundestag.de, under API). |
| Start date | none | Read records changed since this day. Empty starts 30 days ago. |
| Electoral term | none | Optional. Read only one electoral term (Wahlperiode), such as 21. Empty reads every term. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `proceedings` | `id` | `updated` | One row per proceeding: type, title, status, term, day, initiative, subject areas and keywords |
| `printed_papers` | `id` | `updated` | One row per printed paper: number, type, title, publisher, authors, PDF link and proceedings |
| `plenary_minutes` | `id` | `updated` | One row per set of plenary minutes: number, title, publisher, day and PDF link |
| `persons` | `id` | `updated` | One row per person: name, title, type and electoral terms |

Each stream asks for records changed since the saved time, 100 a page. Names and labels are in German.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
