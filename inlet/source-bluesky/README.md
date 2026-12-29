# Inlet source: Bluesky

Reads public data from [Bluesky](https://bsky.app/) into a warehouse for the accounts you name: their profiles with follower and post counts, their posts and reposts with text, language and reply, repost, like and quote counts, and their followers.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bluesky's API documentation, in the shape it documents. This source has **not been run against a real Bluesky account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bluesky-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bluesky**, and fill in the form.

## Signing in

Nothing: these are public reads from Bluesky's AppView (public.api.bsky.app), which need no account or app password. Bluesky limits how often it can be called, and the core waits and tries again when it is told to slow down.

**Test source** reads the profile of the first account in the settings, so a misspelt handle shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Accounts | required | Bluesky handles or DIDs separated by commas, such as bsky.app or did:plc:z72i7hdynmk6r22z27h6tvur (25 at most). |
| Start date | none | The first day of posts to read. Empty starts 90 days ago. |
| Read followers | `true` | Read every follower of each account (100 a call). Off for accounts with many followers. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `profiles` | `did` |  | One row per account: DID, handle, display name, bio, follower, follow and post counts |
| `posts` | `actor`, `uri` | `feed_time` | One row per account and post in its feed (its own posts, replies and reposts): text, times, language, reply links, embed kind and counts |
| `followers` | `actor`, `did` |  | One row per account and follower: DID, handle, display name and times |

An account's feed comes newest first, so a sync reads back until the feed is older than the saved post (less an hour) and keeps only what is newer. Counts on posts read earlier are not updated by later syncs; run a full refresh for fresh counts. An account added to the settings later starts from the saved post, so run a full refresh after adding one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
