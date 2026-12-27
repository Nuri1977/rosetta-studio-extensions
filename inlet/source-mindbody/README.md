# Inlet source: Mindbody

Reads the locations, programs, session types, class descriptions, class schedule and staff of a [Mindbody](https://www.mindbodyonline.com/) business into a warehouse, through the Mindbody Public API v6.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mindbody's API documentation, in the shape it documents. This source has **not been run against a real Mindbody account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mindbody-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mindbody**, and fill in the form.

## Signing in

**API key**: in the Mindbody developer portal, **Account → API Credentials**. **Site ID** is the business's site; its owner must allow your developer account first (`-99` is the public sandbox). Both are sent as the `Api-Key` and `SiteId` headers. **Staff user token** is optional: a token from `usertoken/issue` for fields that only staff can see.

**Test source** reads the site's name. The key and token are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your Mindbody developer API key: Developer portal → Account → API Credentials. |
| Site ID | required | The business's site ID (-99 is the public sandbox site). The site owner must allow your developer account first. |
| Staff user token | none | Kept in Studio's keystore. Optional: a staff user token (from usertoken/issue) for fields only staff can see. Empty to read the public data. |
| Start date | none | Read classes from this day (YYYY-MM-DD). Empty for 90 days back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `locations` | `id` |  | The site's locations, with address and amenities |
| `programs` | `id` |  | Service categories (programs) |
| `session_types` | `id` |  | Session types, with their program and default length |
| `class_descriptions` | `id` |  | Class descriptions, with level and program |
| `classes` | `id` |  | Scheduled classes from the start date to 30 days ahead, with teacher, capacity and bookings |
| `staff` | `id` |  | Staff members (the public fields, or more with a staff token) |

Clients, sales and visits are not read: they need a staff token and the site owner's permission for personal data. Classes are read by their date, so the stream is full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
