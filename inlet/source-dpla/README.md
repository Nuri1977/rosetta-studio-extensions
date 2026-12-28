# Inlet source: DPLA

Reads items from the [Digital Public Library of America](https://dp.la/), which gathers books, photographs, maps, recordings and more from America's libraries, archives and museums, for the search words, hub or type you pick, with each item's subjects, into a warehouse, through the [DPLA API](https://pro.dp.la/developers/api-codex) v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from DPLA's API documentation, in the shape it documents. This source has **not been run against a real DPLA account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-dpla-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → DPLA**, and fill in the form.

## Signing in

DPLA needs a free **API key**. Ask for one as the DPLA API documentation says (a request with your email address), and DPLA mails you the key; it is 32 letters and digits. Then fill in at least one of **Search words**, **Provider** and **Type**.

**Test source** counts the items that match.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your DPLA API key, 32 letters and digits; DPLA mails one to you when you ask for it (see Signing in). |
| Search words | none | Words to search for, like weasels or "civil war". Empty matches everything, so fill in a provider or a type then. |
| Provider | none | Only items from this DPLA hub, by its name, like Smithsonian Institution. |
| Type | none | Only items of this type. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `items` | `id` |  | One row per item: title, description, dates, type, format, creators, languages, places, rights, the library that holds it, the hub and links to the item and its thumbnail |
| `item_subjects` | `item_id`, `subject` |  | Each subject of each item |

Every stream is read whole on each sync, 500 items a request. DPLA may stop very deep paging, so keep a read to a narrow search.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
