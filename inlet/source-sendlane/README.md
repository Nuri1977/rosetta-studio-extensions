# Inlet source: Sendlane

Reads the contacts, lists, tags and custom fields of a [Sendlane](https://www.sendlane.com/) account into a warehouse, through its v2 API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Sendlane's API documentation, in the shape it documents. This source has **not been run against a real Sendlane account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sendlane-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Sendlane**, and fill in the form.

## Signing in

**API token**: in Sendlane, open **Account**, then **API**, and make an API access token. It is sent as a Bearer token.

**Test source** reads one list. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. An API access token from Sendlane (Account, API), sent as a Bearer token to the v2 API. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Contacts with consent, tags, lists and custom field values |
| `lists` | `id` |  | Lists and their contact counts |
| `tags` | `id` |  | Tags |
| `custom_fields` | `id` |  | Contact custom fields and their merge tags |

Every stream is read whole each sync, so consent and tag changes are picked up.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
