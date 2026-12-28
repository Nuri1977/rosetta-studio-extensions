# Inlet source: SMTP2GO

Reads the email activity events, sender domains, SMTP users, suppressions and sending totals of an [SMTP2GO](https://www.smtp2go.com/) account into a warehouse, through its API v3.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SMTP2GO's API documentation, in the shape it documents. This source has **not been run against a real SMTP2GO account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-smtp2go-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SMTP2GO**, and fill in the form.

## Signing in

**API key**: in SMTP2GO, open **Sending**, then **API Keys**, add a key and give it the read permissions for activity, statistics, domains, users and suppressions. It is sent in the `X-Smtp2go-Api-Key` header.

**Test source** reads this billing cycle's email totals. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from SMTP2GO (Sending, API Keys) with the read permissions for activity, statistics, domains, users and suppressions. Sent in the X-Smtp2go-Api-Key header. |
| Start date | none | Read activity from this day on (YYYY-MM-DD). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `activity` | `email_id`, `event`, `recipient`, `date` | `date` | Email events (processed, delivered, opened, bounced and so on) with sender, recipient and SMTP answer |
| `sender_domains` | `domain` |  | Sender domains with their DKIM and return path checks and tracking domains |
| `smtp_users` | `username` |  | SMTP users with their status and rate limits (passwords are not read) |
| `suppressions` | `email_address` |  | Suppressed addresses with the reason |
| `email_summary` | `cycle_start` |  | One row of the current billing cycle's totals |

`activity` reads only new events after the first sync, going back an hour each time; the other streams are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
