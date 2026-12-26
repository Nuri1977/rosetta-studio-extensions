# Inlet source: Mailtrap

Reads the accounts, projects, sandbox inboxes and their messages, and sending domains of a [Mailtrap](https://mailtrap.io) account into a warehouse, through the Mailtrap API (`https://mailtrap.io/api`), with an API token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mailtrap's API documentation, in the shape it documents. This source has **not been run against a real Mailtrap account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mailtrap-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mailtrap**, and fill in the form.

## Signing in

1. **API token**: in Mailtrap, **Settings → API Tokens**, add a token with viewer access to the account. It is sent as `Authorization: Bearer <token>`.
2. **Account ID**: the number in your account's address, `mailtrap.io/accounts/<id>`.

**Test source** lists the account's sandbox inboxes (`GET /api/accounts/<id>/inboxes`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Mailtrap, Settings → API Tokens: add a token with viewer access to the account. |
| Account ID | required | The number in the address of your Mailtrap account (mailtrap.io/accounts/<id>), or the id of the account in Settings → Account Settings. |
| Read sandbox messages | `true` | Read the messages in every sandbox inbox (their headers and sizes, not their bodies). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `accounts` | `id` |  | Every account the token can see |
| `projects` | `id` |  | Every sandbox project, with the IDs of its inboxes |
| `inboxes` | `id` |  | Every sandbox inbox, with its message counts |
| `messages` | `id` |  | The messages in every sandbox inbox (headers and sizes; bodies are not read); off when **Read sandbox messages** is off |
| `sending_domains` | `id` |  | Every sending domain, with its DNS and compliance state |

Messages are read 30 at a time per inbox, newest first, asking for older ones after the last ID. Every stream is read whole on each sync. Message bodies, attachments and sending statistics are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
