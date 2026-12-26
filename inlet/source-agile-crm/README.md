# Inlet source: Agile CRM

Reads the contacts, companies, deals and users of an [Agile CRM](https://www.agilecrm.com) account into a warehouse, through its REST API (`https://<domain>.agilecrm.com/dev/api`), with your e-mail and REST API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Agile CRM's API documentation, in the shape it documents. This source has **not been run against a real Agile CRM account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-agile-crm-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Agile CRM**, and fill in the form.

## Signing in

1. **Domain**: the `acme` in `acme.agilecrm.com`.
2. **E-mail**: the address you sign in with.
3. **REST API key**: in Agile CRM, **Admin Settings → Developers & API**. The e-mail and key are sent with HTTP Basic auth.

**Test source** asks for one contact (`GET /dev/api/contacts?page_size=1`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Domain | required | Your Agile CRM domain: the acme in acme.agilecrm.com. |
| E-mail | required | The e-mail address you sign in to Agile CRM with. |
| REST API key | required | Kept in Studio's keystore. In Agile CRM, Admin Settings → Developers & API → REST API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Every contact, with its properties (name, e-mail, phone and custom fields) as JSON |
| `companies` | `id` |  | Every company, with its properties as JSON |
| `deals` | `id` |  | Every deal (opportunity), with its milestone, value and contacts |
| `users` | `id` |  | The users (domain users) of the account |

Agile CRM keeps a contact's and a company's fields as a list of { name, value } properties, kept as JSON in `properties`. Pages come 100 records at a time, the next one found from the cursor on the last record. The API has no filter for what changed, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
