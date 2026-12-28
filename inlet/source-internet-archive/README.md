# Inlet source: Internet Archive

Reads the items of an [Internet Archive](https://archive.org/) search, such as one collection, with their titles, media types, creators, subjects, dates and download counts, and if you like the files of each item, into a warehouse, through the Archive's [scrape and metadata APIs](https://archive.org/developers/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the Internet Archive's API documentation, in the shape it documents. This source has **not been run against a real the Internet Archive account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-internet-archive-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Internet Archive**, and fill in the form.

## Signing in

Reading public items needs no account or key. Fill in a **Search** in the Archive's search syntax, like `collection:nasa`; **Added since** limits the first read to items added from that day on.

**Test source** counts the items that match.

## Settings

| Field | Default | Notes |
|---|---|---|
| Search | required | Which items to read, in the Archive's search syntax, like collection:nasa or creator:"Sample Name" AND mediatype:texts. |
| Added since | none | Read items added to the Archive from this day on (YYYY-MM-DD). Empty reads every match. |
| Days read again | `2` | Each sync reads items added this many days before the last one read again. |
| Read files | `false` | Also read the list of files of every item (one more request per item). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `items` | `identifier` | `addeddate` | One row per item: identifier, title, media type, collections, creators, subjects, date, language, downloads, size and when it was published and added |
| `item_files` | `identifier`, `name` |  | The files of each item, with format, size, checksums and times (only with Read files on) |

`items` reads 1,000 items a request, paging with the scrape API's cursor. `item_files` sends one request per item and reads every item again on each sync, so keep it for small collections.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
