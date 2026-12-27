# Inlet source: PeerTube

Reads one account on a [PeerTube](https://joinpeertube.org) instance into a warehouse: its public videos with their views and likes, its channels, its playlists, and the comment threads under each video, through the PeerTube REST API (`<server>/api/v1`). It reads only what the instance shows to anyone, so it needs no sign-in.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from PeerTube's API documentation, in the shape it documents. This source has **not been run against a real PeerTube account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-peertube-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → PeerTube**, and fill in the form.

## Signing in

No sign-in: the source reads what the instance shows publicly. Fill in the **Server** (the instance's address) and the **Account** name from the account's page address (`/a/<name>`), or `name@host` for an account that lives on another instance.

**Test source** looks the account up. Private and unlisted videos are not read.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server | required | The address of the PeerTube instance, such as https://framatube.org. |
| Account | required | The account name, as in the account page address (/a/<name>), or name@host for an account on another instance. |
| Read comments | `true` | Also read the comment threads of every video, one request per video. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `videos` | `id` |  | The account's public videos, newest first |
| `video_channels` | `id` |  | The account's channels |
| `playlists` | `id` |  | The account's public playlists |
| `comments` | `id` |  | Top-level comment threads of each video (switch off with Read comments) |

Every stream is read whole on each sync, 100 at a time with `start` and `count`. The comments stream makes one request per video; switch **Read comments** off for a large account.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
