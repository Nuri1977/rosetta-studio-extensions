# Inlet source: TalentLMS

Reads the learners, courses, course enrollments, groups, branches and course categories of a [TalentLMS](https://www.talentlms.com) portal into a warehouse, through the TalentLMS REST API (`https://<domain>.talentlms.com/api/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from TalentLMS's API documentation, in the shape it documents. This source has **not been run against a real TalentLMS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-talentlms-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → TalentLMS**, and fill in the form.

## Signing in

1. **Portal domain**: the first part of your portal address, `acme` for `acme.talentlms.com`.
2. **API key**: in TalentLMS, **Account & Settings → Integrations → API**; switch the API on and copy the key (administrators only). It is sent as the user name of Basic sign-in, with an empty password.

**Test source** reads the portal's site information. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Portal domain | required | The first part of your portal address: acme for acme.talentlms.com. |
| API key | required | Kept in Studio's keystore. In TalentLMS, Account & Settings → Integrations → API. Switch the API on and copy the key. Only an administrator can. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Every user of the portal |
| `courses` | `id` |  | Every course |
| `user_courses` | `user_id`, `course_id` |  | Each user's courses, with role, completion and time spent (one request per user) |
| `groups` | `id` |  | Groups, with their users and courses as lists |
| `branches` | `id` |  | Branches of the portal |
| `categories` | `id` |  | Course categories |

The API answers each list whole and has no filter for what changed, so every stream is read whole on each sync. Dates such as `created_on` are kept as the portal writes them (day/month/year text); `last_updated_at` is the user's last change as a time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
