# Inlet source: LearnUpon

Reads the users, courses, enrollments and groups of a [LearnUpon](https://www.learnupon.com/) learning portal into a warehouse, through its API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from LearnUpon's API documentation, in the shape it documents. This source has **not been run against a real LearnUpon account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-learnupon-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → LearnUpon**, and fill in the form.

## Signing in

**Portal and API keys**: in LearnUpon, an administrator opens **Settings → Integrations → API** and makes a username and password for the API. They are sent as HTTP basic auth to your portal's address.

**Test source** lists the groups. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Portal | required | Your portal's address, such as acme.learnupon.com (or just acme). |
| API username | required | The API username: Settings → Integrations → API in LearnUpon (an administrator makes the keys). |
| API password | required | Kept in Studio's keystore. The API password shown with the username. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Learners, managers and admins of the portal |
| `courses` | `id` |  | Courses with their status and version |
| `enrollments` | `id` |  | Who is enrolled in which course, with progress, score and dates |
| `groups` | `id` |  | Groups of users |

Every stream is read whole each sync, page by page until an empty page; pick full refresh with overwrite, or append with dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
