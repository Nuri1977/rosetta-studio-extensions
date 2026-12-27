# Inlet source: Bitrix24

Reads the CRM deals, leads, contacts, companies and activities, the tasks and the users of a [Bitrix24](https://www.bitrix24.com/) portal into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bitrix24's API documentation, in the shape it documents. This source has **not been run against a real Bitrix24 account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bitrix24-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bitrix24**, and fill in the form.

## Signing in

**Webhook address**: in Bitrix24, open **Developer resources**, then **Other**, then **Inbound webhook**, allow **CRM**, **Tasks** and **Users**, and copy the address it shows (it looks like `https://acme.bitrix24.com/rest/1/abc123/`). The code in it is the secret, so it is kept in Studio's keystore.

**Test source** asks who the webhook belongs to (`user.current`).

## Settings

| Field | Default | Notes |
|---|---|---|
| Webhook address | required | Kept in Studio's keystore. The address of an inbound webhook, such as https://acme.bitrix24.com/rest/1/abc123/ (Developer resources, Other, Inbound webhook, with CRM, Tasks and Users allowed). |
| Start date | none | Read records changed since this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `deals` | `id` | `date_modify` | Deals, by when they changed |
| `leads` | `id` | `date_modify` | Leads, by when they changed |
| `contacts` | `id` | `date_modify` | Contacts, by when they changed |
| `companies` | `id` | `date_modify` | Companies, by when they changed |
| `activities` | `id` | `last_updated` | Calls, meetings, mails and other CRM activities |
| `tasks` | `id` | `changed_date` | Tasks, by when they changed |
| `users` | `id` |  | Every user of the portal |

The CRM lists and tasks are read from the start date or the last saved change time (`filter[>DATE_MODIFY]` and the like), oldest first. Bitrix24 sends 50 records a page; the core sends the next `start` until no `next` comes back. Bitrix24 sends numbers as text; the columns store them as numbers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
