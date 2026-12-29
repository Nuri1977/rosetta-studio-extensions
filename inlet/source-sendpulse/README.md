# Inlet source: SendPulse

Reads the mailing lists (address books), the contacts of each list, the email campaigns and the senders of a [SendPulse](https://sendpulse.com/) account into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SendPulse's API documentation, in the shape it documents. This source has **not been run against a real SendPulse account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sendpulse-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SendPulse**, and fill in the form.

## Signing in

**API ID and secret**: in SendPulse, open **Account settings**, then **API**, turn on the REST API and copy the ID and the secret. They are swapped for an access token at SendPulse's token endpoint, which is renewed when it runs out.

**Test source** reads one mailing list. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| ID | required | The REST API ID from SendPulse (Account settings, API). |
| Secret | required | Kept in Studio's keystore. The REST API secret shown next to the ID; it is swapped for an access token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `addressbooks` | `id` |  | Mailing lists with their contact counts |
| `addressbook_emails` | `addressbook_id`, `email` |  | The contacts of each mailing list, with status and variables |
| `campaigns` | `id` |  | Email campaigns with sender, subject, list, status and counts |
| `senders` | `email` |  | Sender addresses and their status |

Every stream is read whole each sync; `addressbook_emails` asks once per mailing list.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
