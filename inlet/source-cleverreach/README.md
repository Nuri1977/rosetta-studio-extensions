# Inlet source: CleverReach

Reads a [CleverReach](https://www.cleverreach.com/) email marketing account into a warehouse: the groups (lists), every receiver in them with their attributes and tags, the sign-up forms and the blacklist.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CleverReach's API documentation, in the shape it documents. This source has **not been run against a real CleverReach account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-cleverreach-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CleverReach**, and fill in the form.

## Signing in

**OAuth client credentials.** Make a REST API app in CleverReach (My account → Extras → REST API) and paste its client ID and secret; the source gets its own access token and renews it.

**Test source** lists the groups.

## Settings

| Field | Default | Notes |
|---|---|---|
| Client ID | required | The client ID of an OAuth app made in CleverReach under My account → Extras → REST API. |
| Client secret | required | Kept in Studio's keystore. That app's client secret. |
| Group IDs | none | Read receivers of only these groups, comma separated. Empty reads every group. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `groups` | `id` |  | One row per group (list) |
| `receivers` | `group_id`, `id` |  | One row per receiver in each group, 1,000 per page, with attributes and tags as JSON |
| `forms` | `id` |  | One row per sign-up form |
| `blacklist` | `email` |  | One row per blacklisted address |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
