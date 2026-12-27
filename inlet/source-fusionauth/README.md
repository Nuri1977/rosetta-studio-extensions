# Inlet source: FusionAuth

Reads the tenants, applications, groups, users, audit log, login records and event log of a [FusionAuth](https://fusionauth.io) instance into a warehouse, through FusionAuth's REST API (`/api`). It works with FusionAuth Cloud and with instances that you run yourself, and it only reads.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from FusionAuth's API documentation, in the shape it documents. This source has **not been run against a real FusionAuth account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-fusionauth-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → FusionAuth**, and fill in the form.

## Signing in

**FusionAuth address**: the address of your instance, such as `https://auth.example.com` or `https://example.fusionauth.io`.

**API key**: in the FusionAuth admin UI, **Settings** → **API Keys** → **Add**. Allow `GET` on `/api/tenant`, `/api/application`, `/api/group`, `/api/user/search`, `/api/system/audit-log/search`, `/api/system/login-record/search` and `/api/system/event-log/search`, or leave every endpoint unticked for a key that may call them all. It is sent in the `Authorization` header and kept in Studio's keystore.

**Tenant ID**: leave empty to read every tenant. A key locked to one tenant needs that tenant's ID here, sent as `X-FusionAuth-TenantId`.

**Start date**: how far back the first sync reads the three logs.

**Test source** lists the applications.

## Settings

| Field | Default | Notes |
|---|---|---|
| FusionAuth address | required | The address of your FusionAuth instance, such as https://auth.example.com or https://example.fusionauth.io. |
| API key | required | Kept in Studio's keystore. An API key from Settings → API Keys, with GET on the endpoints listed in this source's README. |
| Tenant ID | none | Leave empty to read every tenant; give a tenant ID when the API key is locked to one tenant or you want only one. |
| Start date | none | How far back to read the audit log, login records and event log on the first sync, such as 2026-01-01. Leave empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tenants` | `id` |  | Every tenant |
| `applications` | `id` |  | Every application, with its roles |
| `groups` | `id` |  | Every group, with its roles |
| `users` | `id` |  | Every user, with registrations and group memberships, through user search |
| `audit_logs` | `id` | `insert_instant` | The admin audit log; each sync reads from the last entry on |
| `login_records` | `user_id`, `instant`, `application_id` | `instant` | Every login; keyed by user, time and application; each sync reads from the last one on |
| `event_logs` | `id` | `insert_instant` | FusionAuth's event log (email, SMTP and webhook errors); each sync reads from the last entry on |

`users` reads the whole user search on each sync, sorted by creation time. FusionAuth's user search returns at most 10,000 users by default with the Elasticsearch search engine; raise the index's `max_result_window` for more.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
