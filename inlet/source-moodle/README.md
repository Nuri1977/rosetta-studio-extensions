# Inlet source: Moodle

Reads the courses, course categories and users of a [Moodle](https://moodle.org/) site (self-hosted or MoodleCloud) into a warehouse, through its REST web services.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Moodle's API documentation, in the shape it documents. This source has **not been run against a real Moodle account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-moodle-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Moodle**, and fill in the form.

## Signing in

**Site address**: the address of the Moodle site.

**Web service token**: a site administrator turns on web services and the REST protocol (**Site administration → Server → Web services → Overview**), adds an external service with the functions `core_webservice_get_site_info`, `core_course_get_courses`, `core_course_get_categories` and `core_user_get_users`, and makes a token for a user allowed to use it (**Manage tokens → Create token**). It is sent as the `wstoken` parameter, as Moodle asks.

**Test source** reads the site's name and the token's user, and shows Moodle's own message when the token or a function is not allowed. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site address | required | The address of the Moodle site, such as https://learn.example.edu (no /login or /course at the end). |
| Web service token | required | Kept in Studio's keystore. A REST web service token: Site administration → Server → Web services → Manage tokens → Create token, for a service that allows core_webservice_get_site_info, core_course_get_courses, core_course_get_categories and core_user_get_users. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `courses` | `id` |  | Courses, including the site's front page course (format `site`) |
| `categories` | `id` |  | Course categories, with their parent and path |
| `users` | `id` |  | Users with an email address, with when they last signed in |

Every stream is read whole on each sync (Moodle's functions answer in one piece), so pick full refresh with overwrite. Enrolments and grades are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
