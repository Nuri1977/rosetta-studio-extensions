# Inlet source: Sessionize

Reads the schedule of a [Sessionize](https://sessionize.com/) event (sessions, speakers, rooms, categories and custom questions) into a warehouse, through one of its published JSON endpoints.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Sessionize's API documentation, in the shape it documents. This source has **not been run against a real Sessionize account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sessionize-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Sessionize**, and fill in the form.

## Signing in

**API endpoint ID**: in Sessionize, open the event's **API / Embed** page and create an endpoint with JSON output. Its address looks like `https://sessionize.com/api/v2/<id>/view/All`; paste the ID (or the address up to it). There is no key: anyone with the ID can read the endpoint, so it is kept in Studio's keystore like a secret.

**Test source** counts the sessions and speakers.

## Settings

| Field | Default | Notes |
|---|---|---|
| API endpoint ID | required | Kept in Studio's keystore. The ID of a JSON endpoint: the event's API / Embed page → Create endpoint (JSON), the part of its address after /api/v2/. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `sessions` | `id` |  | Sessions, with times, room, speaker IDs, category items and answers |
| `speakers` | `id` |  | Speakers, with bio, links and their session IDs |
| `rooms` | `id` |  | Rooms |
| `categories` | `id` |  | Categories, with their items |
| `questions` | `id` |  | The event's custom questions |

Every stream comes from the same `All` view and is read whole on each sync, so pick full refresh with overwrite. Only what the endpoint is set to show comes back (for example, accepted sessions only).

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
