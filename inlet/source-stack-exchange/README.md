# Inlet source: Stack Exchange

Reads the questions, answers, comments, popular tags and site totals of a [Stack Exchange](https://stackexchange.com) site, such as Stack Overflow, Server Fault or Database Administrators, into a warehouse, through the public Stack Exchange API 2.3. It reads public posts only, without signing in, and leaves out post bodies.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Stack Exchange's API documentation, in the shape it documents. This source has **not been run against a real Stack Exchange account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-stack-exchange-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Stack Exchange**, and fill in the form.

## Signing in

No sign-in. **Site** is the site's short name, such as `stackoverflow` or `dba`.

**Tags** limits questions to those with all the given tags (separated by semicolons); answers and comments are then left out, since the API cannot filter them by tag.

**App key** is optional: a key registered on stackapps.com raises the quota from 300 to 10,000 requests a day for this address.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site | required | The site's short name, such as stackoverflow, serverfault, superuser or dba. |
| Tags | none | Read only questions with all of these tags, separated by semicolons, such as duckdb or dbt;sql. Leave empty for every question. |
| Start date | required | Read posts created from this date on the first sync, such as 2026-12-01. Big sites get thousands of posts a day, so start near today. |
| App key | none | Kept in Studio's keystore. Optional. A key from stackapps.com raises the daily quota from 300 to 10,000 requests. It is not a secret, but it is kept in Studio's keystore. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `questions` | `question_id` | `creation_date` | Questions created from the start date on, with tags, score and owner |
| `answers` | `answer_id` | `creation_date` | Answers created from the start date on (left out when Tags is set) |
| `comments` | `comment_id` | `creation_date` | Comments created from the start date on (left out when Tags is set) |
| `tags` | `name` |  | The 1,000 most popular tags and their question counts |
| `site_totals` | `site` |  | One row: the site's totals when the sync ran |

Questions, answers and comments are read again from the newest creation time seen, so a post's later score and edits are not followed. Tags and site totals are read whole on each sync. Big sites get thousands of posts a day: keep the start date near today and add an app key.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
