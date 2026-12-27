# Inlet source: pretalx

Reads the submissions, speakers, reviews, rooms and tags of one [pretalx](https://pretalx.com/) event (the call for papers and conference planning tool), on pretalx.com or a self-hosted server, into a warehouse, through the pretalx REST API. Texts given in several languages land in English, or in the first language given.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from pretalx's API documentation, in the shape it documents. This source has **not been run against a real pretalx account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pretalx-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → pretalx**, and fill in the form.

## Signing in

**pretalx address**: `https://pretalx.com`, or your own server's address.

**API token**: from **Settings → API** in your pretalx user settings, sent as `Authorization: Token …`. It reads with the rights of your user, so reviews and speaker email addresses come only if your user may see them.

**Event**: the event's short name, as in `pretalx.com/democon/`.

**Test source** reads the event's name. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| pretalx address | `https://pretalx.com` | The address of the pretalx instance. Leave the default for pretalx.com, or enter your own server, such as https://cfp.example.org. |
| API token | required | Kept in Studio's keystore. An API token from your user settings in pretalx (Settings → API), with read access to the event. |
| Event | required | The event's short name (slug) as in its address, such as democon in pretalx.com/democon/. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `submissions` | `code` |  | Submissions (proposals) with state, type, track, duration and speaker codes |
| `speakers` | `code` |  | Speakers with their biography and submissions |
| `reviews` | `id` |  | Reviews with score and text, if your user may read them |
| `rooms` | `id` |  | Rooms with capacity |
| `tags` | `id` |  | Submission tags |

The pretalx API has no change filter, so every stream reads in full each time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
