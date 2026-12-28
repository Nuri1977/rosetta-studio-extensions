# Inlet source: Dotdigital

Reads the contacts, address books, campaigns and contact data fields of a [Dotdigital](https://dotdigital.com/) account into a warehouse, through its v2 API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Dotdigital's API documentation, in the shape it documents. This source has **not been run against a real Dotdigital account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-dotdigital-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Dotdigital**, and fill in the form.

## Signing in

**API user**: in Dotdigital, open **Settings**, then **Access**, then **API users**, and make an API user. Use its email address and password; they are sent with Basic auth. Pick the **region** shown in the API endpoint on that page (r1, r2 or r3).

**Test source** reads the account's details. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Region | `r1` | The region of the account: r1 (Europe), r2 (North America) or r3 (Asia Pacific), as in the API endpoint shown under Settings, Access, API users. |
| API user | required | The email address of an API user (Settings, Access, API users), sent with Basic auth. |
| Password | required | Kept in Studio's keystore. The password of that API user. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Contacts with opt-in, status and data field values |
| `address_books` | `id` |  | Address books and their contact counts |
| `campaigns` | `id` |  | Campaigns with subject, sender and status |
| `data_fields` | `name` |  | The contact data fields of the account |

Every stream is read whole each sync, so status changes are picked up.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
