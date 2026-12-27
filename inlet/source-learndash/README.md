# Inlet source: LearnDash

Reads the courses, lessons, topics, quizzes and groups of a [LearnDash](https://www.learndash.com/) site (the WordPress LMS plugin) into a warehouse, through its REST API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from LearnDash's API documentation, in the shape it documents. This source has **not been run against a real LearnDash account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-learndash-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → LearnDash**, and fill in the form.

## Signing in

**Site address**: the address of the WordPress site. LearnDash's REST API v2 must be on (**LearnDash LMS → Settings → Advanced → REST API**).

**User name** and **Application password**: an administrator's WordPress user name, and an application password from **Users → Profile → Application Passwords → Add New**. They are sent with HTTP basic sign-in, as WordPress asks.

**Test source** lists one course. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site address | required | The address of the WordPress site running LearnDash, such as https://academy.example.com (LearnDash 3.0 or later, with REST API v2 on). |
| User name | required | A WordPress administrator user name that the application password belongs to. |
| Application password | required | Kept in Studio's keystore. Users → Profile → Application Passwords → Add New. The spaces in it can stay. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `courses` | `id` |  | Courses of every status, with their price type and certificate |
| `lessons` | `id` |  | Lessons and the course they belong to |
| `topics` | `id` |  | Topics and their course and lesson |
| `quizzes` | `id` |  | Quizzes and their course and lesson |
| `groups` | `id` |  | Groups |

Every stream is read whole on each sync (100 records a page, following WordPress's next-page links), so pick full refresh with overwrite. User progress and quiz attempts are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
