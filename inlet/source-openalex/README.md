# Inlet source: OpenAlex

Reads one institution's works, their authorships, its authors and its profile from [OpenAlex](https://openalex.org/), the open catalogue of scholarly works, into a warehouse.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OpenAlex's API documentation, in the shape it documents. This source has **not been run against a real OpenAlex account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-openalex-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OpenAlex**, and fill in the form.

## Signing in

OpenAlex needs no account. Fill in the **Institution ID** (search the institution on openalex.org; its ID starts with I). An **Email** is sent as `mailto`, which OpenAlex asks for and serves faster; an **API key** raises the daily limit and is kept in Studio's keystore.

**Test source** reads the institution's profile.

## Settings

| Field | Default | Notes |
|---|---|---|
| Institution ID | required | The OpenAlex ID of the institution, like I136199984, or its address https://openalex.org/I136199984. |
| Email | none | Optional. Sent as mailto, which puts the requests in the faster "polite pool". |
| API key | none | Kept in Studio's keystore. Optional. An OpenAlex API key, sent as the api_key parameter, for higher daily limits. |
| Start date | none | Read works published on or after this day (YYYY-MM-DD). Empty reads the last two years. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `works` | `id` | `publication_date` | Works with at least one author from the institution (or one of its parts), with open access status and source |
| `work_authorships` | `work_id`, `author_position`, `author_id` | `publication_date` | One row per author of each work, with the author's institutions |
| `authors` | `id` |  | Authors whose last known institution is this one |
| `institution` | `id` |  | One row: the institution's profile and totals |

`works` and `work_authorships` read only works published since the newest one already read, going back 30 days for late additions; `authors` and `institution` are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
