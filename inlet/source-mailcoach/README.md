# Inlet source: Mailcoach

Reads the email lists, subscribers, tags, campaigns and templates of a [Mailcoach](https://www.mailcoach.app) account, hosted on mailcoach.app or self-hosted, into a warehouse, through the Mailcoach API. Template and campaign content is not read, only their details and counts.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mailcoach's API documentation, in the shape it documents. This source has **not been run against a real Mailcoach account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mailcoach-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mailcoach**, and fill in the form.

## Signing in

1. **API endpoint**: the address Mailcoach shows under **Settings → API tokens**, such as `https://acme.mailcoach.app/api`.
2. **API token**: on the same screen, **Create token**. It is sent as `Authorization: Bearer <token>`.

**Test source** reads your user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API endpoint | required | The API address Mailcoach shows under Settings → API tokens, such as https://acme.mailcoach.app/api. |
| API token | required | Kept in Studio's keystore. In Mailcoach, Settings → API tokens → Create token. |
| Read subscribers | `true` | Read every subscriber of every list. Switch off to read only lists, campaigns and templates. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `email_lists` | `uuid` |  | Every list |
| `subscribers` | `uuid` |  | Per list; can be switched off |
| `tags` | `uuid` |  | Per list |
| `campaigns` | `uuid` |  | With open, click and bounce counts |
| `templates` | `uuid` |  | Names only |

Every stream is read whole on each sync, following the API's next page link. Large lists can take a while.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
