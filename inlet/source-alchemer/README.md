# Inlet source: Alchemer

Reads the surveys, survey responses and contact lists of an [Alchemer](https://www.alchemer.com) account (formerly SurveyGizmo) into a warehouse, through the Alchemer API v5 (`https://api.alchemer.com/v5`, or the EU or Canada host), with an API token and secret.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Alchemer's API documentation, in the shape it documents. This source has **not been run against a real Alchemer account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-alchemer-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Alchemer**, and fill in the form.

## Signing in

1. **API token** and **API token secret**: in Alchemer, your account menu → **Integrations → API**, create an API key. Both are sent as query parameters (`api_token`, `api_token_secret`), as Alchemer asks.
2. **Data center**: `us`, `eu` or `ca`.
3. **Responses since** (optional): the first day of responses to read.

**Test source** asks for one survey (`GET /v5/survey?resultsperpage=1`). The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | In Alchemer, your account menu → Integrations → API: create an API key and copy its API token. |
| API token secret | required | Kept in Studio's keystore. The secret shown next to the API token. |
| Data center | `us` | Where the account lives: us (api.alchemer.com), eu (api.alchemer.eu) or ca (api.alchemer-ca.com). |
| Responses since | none | Read survey responses submitted on or after this date (YYYY-MM-DD). Empty reads them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `surveys` | `id` |  | Every survey, with its statistics and links as JSON |
| `survey_responses` | `survey_id`, `id` | `date_submitted` | Every response of every survey, with its answers in `survey_data` as JSON; keyed by survey and response id. After the first sync only responses submitted since the last one are asked for |
| `contact_lists` | `id` |  | Every contact list |

Pages come 500 records at a time. Surveys and contact lists are read whole on each sync. Alchemer gives times in the account's time zone with its abbreviation (such as EST); they are stored as UTC. A response edited after it was submitted is not read again.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
