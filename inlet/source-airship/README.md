# Inlet source: Airship

Reads the channels (devices and other addresses), named users, segments and static lists of an [Airship](https://www.airship.com/) project into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Airship's API documentation, in the shape it documents. This source has **not been run against a real Airship account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-airship-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Airship**, and fill in the form.

## Signing in

**App key and master secret**: in Airship, open the project's **Settings**, then **APIs & Integrations**, and copy the app key and the app master secret. They are sent as Basic auth, with Airship's version 3 accept header. Pick the **data center** of the project (us or eu).

**Test source** reads the project's segments. The master secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Data center | `us` | Where the project lives: us (go.urbanairship.com) or eu (go.airship.eu). |
| App key | required | The app key of the project (Settings, APIs and Integrations). |
| App master secret | required | Kept in Studio's keystore. The app master secret shown next to the app key, sent with the key as Basic auth. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `channels` | `channel_id` |  | Channels with device type, opt-in, named user and tags |
| `named_users` | `named_user_id` |  | Named users with their tags, attributes and channels |
| `segments` | `id` |  | Segments |
| `lists` | `name` |  | Static lists with channel counts and status |

Every stream is read whole each sync, so opt-outs and tag changes are picked up.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
