# Inlet source: Mautic

Reads the contacts, segments, campaigns and emails of a [Mautic](https://www.mautic.org) instance into a warehouse, through Mautic's REST API (`<instance>/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mautic's API documentation, in the shape it documents. This source has **not been run against a real Mautic account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mautic-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mautic**, and fill in the form.

## Signing in

1. **Mautic address**: the address of your instance, such as `https://mautic.example.com`.
2. **User name** and **Password**: a Mautic user that can view contacts, segments, campaigns and emails. Basic sign-in must be switched on: in Mautic, **Settings → Configuration → API settings**, set **API enabled** and **HTTP basic auth enabled** to Yes.

**Test source** reads that user (`GET /api/users/self`). The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Mautic address | required | The address of your Mautic instance, such as https://mautic.example.com. |
| User name | required | A Mautic user that can view contacts, segments, campaigns and emails. |
| Password | required | Kept in Studio's keystore. That user's password. Basic sign-in to the API must be switched on: in Mautic, Settings → Configuration → API settings, set API enabled and HTTP basic auth enabled to Yes. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Email, name, company and country taken out of the contact's fields; every field as JSON in `fields`; tags as JSON |
| `segments` | `id` |  | Filters as JSON |
| `campaigns` | `id` |  |  |
| `emails` | `id` |  | Sent and read counts |

Mautic's lists answer the records as an object keyed by ID, so a small hook lists them. The API's filter for changed records leaves out contacts that were never changed, so every stream is read whole on each sync, 100 records a page by offset, ordered by ID; the warehouse keeps one row a record.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
