# Inlet source: MailerSend

Reads the domains, messages, templates and recipients of a [MailerSend](https://www.mailersend.com) account into a warehouse, through the MailerSend API (`https://api.mailersend.com/v1`), with an API token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from MailerSend's API documentation, in the shape it documents. This source has **not been run against a real MailerSend account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mailersend-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → MailerSend**, and fill in the form.

## Signing in

1. **API token**: in MailerSend, **Integrations → API tokens**, create a token with read access to domains, activity, templates and recipients. It is sent as `Authorization: Bearer <token>`.

**Test source** lists the domains (`GET /v1/domains`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In MailerSend, Integrations → API tokens: create a token with read access to domains, activity (messages), templates and recipients. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `domains` | `id` |  | Every sending domain, with its DNS and tracking state |
| `messages` | `id` |  | Every message the account sent (id and times; the list gives no more) |
| `templates` | `id` |  | Every template |
| `recipients` | `id` |  | Every recipient the account has sent to |

Pages come 100 records at a time, following the API's next links. The API has no filter for what changed on these lists, so every stream is read whole on each sync. Per-domain activity and analytics are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
