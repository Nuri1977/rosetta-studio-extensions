# Inlet source: Matrix Synapse

Reads the users, rooms, reported events and federation destinations of a [Synapse](https://element-hq.github.io/synapse/) Matrix homeserver into a warehouse, through Synapse's admin API (`/_synapse/admin`). Synapse runs on your own server, so the address is yours to give. No messages are read.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Synapse's API documentation, in the shape it documents. This source has **not been run against a real Synapse account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-synapse-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Matrix Synapse**, and fill in the form.

## Signing in

**Homeserver address**: the address clients use, such as `https://matrix.example.com`. Many servers only open `/_synapse/admin` on an internal address; give that one if so.

**Admin access token**: the access token of a user who is a server admin. In Element, **Settings** → **Help & About** → **Access Token**. It is sent as a bearer token and kept in Studio's keystore. It stops working when that session is logged out, so a session made only for Studio is best.

**Test source** reads the first user.

## Settings

| Field | Default | Notes |
|---|---|---|
| Homeserver address | required | The client address of your Synapse homeserver, such as https://matrix.example.com. |
| Admin access token | required | Kept in Studio's keystore. The access token of a server admin user (in Element: Settings → Help & About → Access Token). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `name` |  | Local users, guests and deactivated ones too |
| `rooms` | `room_id` |  | Rooms the server knows, with member counts and settings |
| `event_reports` | `id` |  | Events users reported to the server admins |
| `destinations` | `destination` |  | Servers this one federates with, and when sending to them last failed |

The admin API has no change filter, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
