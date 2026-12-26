# Inlet source: Canvas LMS

Reads the accounts, courses, users and course enrollments (with current and final grades) of a [Canvas LMS](https://www.instructure.com/canvas) school into a warehouse, through the Canvas REST API (`<your Canvas>/api/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Canvas LMS's API documentation, in the shape it documents. This source has **not been run against a real Canvas LMS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-canvas-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Canvas LMS**, and fill in the form.

## Signing in

1. **Canvas address**: the address you open Canvas at, such as `https://school.instructure.com`.
2. **Access token**: in Canvas, **Account → Settings → Approved Integrations → New Access Token**. Use an account administrator: the source reads the accounts that user manages, and their courses, users and enrollments. A teacher's or student's token sees no accounts. It is sent as `Authorization: Bearer …`.

**Test source** reads your own Canvas profile. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Canvas address | required | The address of your Canvas, such as https://school.instructure.com. |
| Access token | required | Kept in Studio's keystore. In Canvas, Account → Settings → Approved Integrations → New Access Token. Use an account administrator, who can see the courses, users and enrollments of the accounts they manage. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `accounts` | `id` |  | The accounts your user administers |
| `courses` | `id` |  | Each account's courses (sub-accounts included), with the number of students |
| `users` | `id` |  | Each account's users |
| `enrollments` | `id` |  | Each course's active and invited enrollments, with scores and grades |

Every list is paged with the `Link` header, 100 a page. The API has no filter for what changed across these lists, so every stream is read whole on each sync. Canvas answers a rate limit with HTTP 403 and `Rate Limit Exceeded`; the source waits and tries again.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
