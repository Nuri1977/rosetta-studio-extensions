# Inlet source: Monica

Reads the contacts, activities, notes, reminders, tasks, calls and tags of a [Monica](https://www.monicahq.com) personal CRM into a warehouse, through Monica's REST API (`/api`). It works with the hosted service and with your own Monica server.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Monica's API documentation, in the shape it documents. This source has **not been run against a real Monica account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-monica-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Monica**, and fill in the form.

## Signing in

**Address**: `https://app.monicahq.com` for the hosted service (the default), or the address of your own server.

**API token**: in Monica, **Settings → API → Personal access tokens → Create a new token**, and copy it (it is shown once).

**Test source** reads your own user (`/api/me`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Address | `https://app.monicahq.com` | https://app.monicahq.com for the hosted service, or the address of your own Monica server. |
| API token | required | Kept in Studio's keystore. In Monica, Settings → API → Create a new token (a personal access token). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` | `updated_at` | Every contact, with dates, career, addresses and tags; read by last change, newest first, back to the last sync |
| `activities` | `id` |  | Activities, with who took part |
| `notes` | `id` |  | Notes on contacts |
| `reminders` | `id` |  | Reminders and how often they repeat |
| `tasks` | `id` |  | Tasks, done and open |
| `calls` | `id` |  | Logged phone calls |
| `tags` | `id` |  | Tags |

Contacts are read with `sort=-updated_at` and stop at the last saved change; the other lists are read whole each time (100 a page).

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
