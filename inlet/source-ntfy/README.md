# Inlet source: ntfy

Reads the messages of the [ntfy](https://ntfy.sh) topics you name into a warehouse, by polling each topic (`GET /<topic>/json?poll=1`). It works with ntfy.sh and with ntfy servers that you run yourself, and it only reads; it never publishes.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ntfy's API documentation, in the shape it documents. This source has **not been run against a real ntfy account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ntfy-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ntfy**, and fill in the form.

## Signing in

**Server address**: `https://ntfy.sh`, or the address of your own ntfy server.

**Topics**: the topics to read, separated by commas, such as `backups,alerts`.

Open topics need no sign-in. For protected topics, give an **Access token** (starts with `tk_`; in the ntfy web app, **Account** → **Access tokens**), sent as a Bearer token, or a **Username** and **Password**, sent with basic auth. The token wins if both are given.

**Test source** polls the first topic for the last minute. The token and password are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | `https://ntfy.sh` | https://ntfy.sh, or the address of your own ntfy server. |
| Topics | required | The topics to read, separated by commas, such as backups,alerts. |
| Access token | none | Kept in Studio's keystore. An access token (starts with tk_) for protected topics. Leave empty for open topics or when you use a username and password. |
| Username | none | For protected topics, instead of a token. |
| Password | none | Kept in Studio's keystore. That user's password. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `messages` | `id` | `time` | Messages of every topic, keyed by message ID; each sync asks only for messages since the last one |

ntfy keeps messages only for its cache duration (12 hours on ntfy.sh by default), so a sync reads only what is still cached. Sync more often than that to keep every message.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
