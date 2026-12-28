# Inlet source: ClickMeeting

Reads the webinar and meeting rooms of a [ClickMeeting](https://clickmeeting.com/) account, the sessions held in each room and who attended each session into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ClickMeeting's API documentation, in the shape it documents. This source has **not been run against a real ClickMeeting account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-clickmeeting-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ClickMeeting**, and fill in the form.

## Signing in

**API key**: in ClickMeeting, open **Account settings**, then **API**, and copy the key. It is sent in the `X-Api-Key` header.

**Test source** lists the active rooms. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. The API key from ClickMeeting (Account settings, API). Sent in the X-Api-Key header. |
| Read attendees | `true` | Also read who attended each session (one request per session). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `conferences` | `id` |  | Active and inactive rooms, with type, access and schedule |
| `sessions` | `id` |  | The sessions held in each room, with visitor counts |
| `attendees` | `session_id`, `uid` |  | Who joined each session, with role, device and rating; off with Read attendees |

Every stream is read whole each sync: rooms first, then one request per room for its sessions and one per session for its attendees, so an account with many sessions takes longer. ClickMeeting gives no way to list contacts, so they are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
