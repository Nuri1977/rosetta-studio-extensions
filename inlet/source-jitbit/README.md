# Inlet source: Jitbit Helpdesk

Reads the tickets, categories, users and companies of a [Jitbit Helpdesk](https://www.jitbit.com/helpdesk/) (SaaS or your own server) into a warehouse, through Jitbit's REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Jitbit's API documentation, in the shape it documents. This source has **not been run against a real Jitbit account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-jitbit-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Jitbit Helpdesk**, and fill in the form.

## Signing in

**Helpdesk address**: such as `https://acme.jitbit.com/helpdesk` for Jitbit SaaS, or the address of your own server.

**API token**: shown at `<helpdesk address>/User/Token` while signed in, and sent as `Authorization: Bearer …`. It reads what that user can see; the `users` and `companies` streams need a helpdesk administrator. Changing the user's password makes a new token.

**Test source** lists the categories. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Helpdesk address | required | The address of your helpdesk, such as https://acme.jitbit.com/helpdesk for Jitbit SaaS, or your own server. |
| API token | required | Kept in Studio's keystore. Your API token, shown at <helpdesk address>/User/Token while signed in. Users and companies need an administrator. |
| Start date | none | Read tickets updated from this date on in the first sync, such as 2026-01-01. Leave empty for every ticket. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tickets` | `issue_id` | `last_updated` | Tickets, with their status, category, customer and technician; read from the day of the newest update on |
| `categories` | `category_id` |  | Categories the user can see, with their section |
| `users` | `user_id` |  | Users, technicians and administrators (administrators only) |
| `companies` | `company_id` |  | Customer companies (administrators only) |

Jitbit filters tickets by update day, so each sync reads that whole day again; tickets are read 300 a page. Ticket bodies and replies are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
