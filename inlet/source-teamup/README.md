# Inlet source: Teamup

Reads the sub-calendars and events of a [Teamup](https://www.teamup.com/) calendar into a warehouse, through the Teamup Calendar API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Teamup's API documentation, in the shape it documents. This source has **not been run against a real Teamup account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-teamup-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Teamup**, and fill in the form.

## Signing in

**API key**: request one at `teamup.com/api-keys/request`; it is sent in the `Teamup-Token` header. **Calendar key** is the part after `teamup.com/` in a link to the calendar; a read-only link's key is enough.

**Test source** lists the sub-calendars. Both keys are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Teamup API key, requested at teamup.com/api-keys/request. It is sent in the Teamup-Token header. |
| Calendar key | required | Kept in Studio's keystore. The calendar key: the part after teamup.com/ in a calendar link (a read-only key is enough). |
| Start date | none | Read events from this day (YYYY-MM-DD). Empty for one year back. |
| Days ahead | `365` | How many days of upcoming events to read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `subcalendars` | `id` |  | The calendar's sub-calendars, with color and whether they allow overlaps |
| `events` | `id` |  | Events from the start date to the days ahead, with who, where, notes and recurrence; each repeat of a recurring event is its own row |

Events are read in 90-day windows by their date, not by when they changed, so the stream is full refresh; pick overwrite so moved or deleted events go away.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
