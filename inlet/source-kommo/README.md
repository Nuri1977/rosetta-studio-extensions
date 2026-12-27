# Inlet source: Kommo

Reads the leads, contacts, companies, tasks, pipelines and users of a [Kommo](https://www.kommo.com) CRM account into a warehouse, through its API v4 (`<subdomain>.kommo.com/api/v4`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Kommo's API documentation, in the shape it documents. This source has **not been run against a real Kommo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kommo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kommo**, and fill in the form.

## Signing in

**Subdomain**: the first part of your Kommo address, `mycompany` for `mycompany.kommo.com`.

**Long-lived token**: in Kommo, **Settings → Integrations → Create integration**, make a private integration, then **Keys and scopes → Generate long-lived token**. The token acts as the user who made it, so it reads what that user can see.

**Start date** (optional): leads, contacts, companies and tasks are read from this day on.

**Test source** reads the account. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Subdomain | required | The first part of your Kommo address: mycompany for mycompany.kommo.com. |
| Long-lived token | required | Kept in Studio's keystore. In Kommo, Settings → Integrations → Create integration (private) → Keys and scopes → Generate long-lived token. |
| Start date | none | Read leads, contacts, companies and tasks changed on or after this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `leads` | `id` | `updated_at` | Leads (deals), with pipeline stage, price, tags and custom fields |
| `contacts` | `id` | `updated_at` | Contacts, with tags and custom fields |
| `companies` | `id` | `updated_at` | Companies, with tags and custom fields |
| `tasks` | `id` | `updated_at` | Tasks, with the lead, contact or company they belong to |
| `pipelines` | `id` |  | Sales pipelines, with their stages |
| `users` | `id` |  | Users of the account |

Lists follow the `_links.next` link, 250 at a time. Leads, contacts, companies and tasks ask only for what changed since the last sync (`filter[updated_at][from]`); an empty answer (204) ends a stream. Pipelines and users are a full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
