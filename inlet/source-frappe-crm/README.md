# Inlet source: Frappe CRM

Reads the leads, deals, organizations, contacts, tasks and notes of a [Frappe CRM](https://frappe.io/crm) site into a warehouse, through the Frappe framework's REST API (`/api/resource`), on Frappe Cloud or your own server.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Frappe CRM's API documentation, in the shape it documents. This source has **not been run against a real Frappe CRM account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-frappe-crm-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Frappe CRM**, and fill in the form.

## Signing in

**Site address**: the address of the Frappe site that runs Frappe CRM, such as `https://crm.example.com`.

**API key** and **API secret**: open the user in the desk (**/app/user**) → **Settings → API Access → Generate Keys**; the secret is shown once. They are sent as `Authorization: token <key>:<secret>`, and the source reads what that user's roles may read (a Sales User or Sales Manager).

**Test source** names the signed-in user. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site address | required | The address of your Frappe site that runs Frappe CRM, such as https://crm.example.com or https://acme.frappe.cloud. |
| API key | required | The API key of a Frappe user that may read CRM records: the user → Settings → API Access → Generate Keys. |
| API secret | required | Kept in Studio's keystore. The API secret shown once when the keys are generated. |
| Start date | none | Read records changed from this date on in the first sync, such as 2026-01-01. Leave empty for all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `leads` | `name` |  | CRM Lead records |
| `deals` | `name` |  | CRM Deal records |
| `organizations` | `name` |  | CRM Organization records |
| `contacts` | `name` |  | Contacts (the Frappe Contact doctype) |
| `tasks` | `name` |  | CRM Task records, with the lead or deal they belong to |
| `notes` | `name` |  | FCRM Note records, with the lead or deal they belong to |

Each record's key is its document name. Changed records are found with a `modified >=` filter, oldest first, 100 a page. Frappe gives times in the site's own time zone without an offset, so they land as if they were UTC.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
