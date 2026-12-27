# Inlet source: SupportBee

Reads the tickets, users, teams and labels of a [SupportBee](https://supportbee.com/) help desk into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SupportBee's API documentation, in the shape it documents. This source has **not been run against a real SupportBee account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-supportbee-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SupportBee**, and fill in the form.

## Signing in

**Company subdomain**: the first part of your SupportBee address (acme for acme.supportbee.com). **API token**: in SupportBee, **Settings → API Token**. The token is sent as the `auth_token` query parameter, as SupportBee asks, and reads what its agent can see.

**Test source** reads the labels. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Company subdomain | required | The first part of your SupportBee address: acme for acme.supportbee.com. |
| API token | required | Kept in Studio's keystore. Your SupportBee API token: Settings → API Token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tickets` | `id` |  | Every ticket, open and archived (spam and trash left out), with its requester, assignee and labels |
| `users` | `id` |  | The agents and other users |
| `teams` | `id` |  | The teams, with their members |
| `labels` | `id` |  | The labels |

The streams are read whole on each sync; pick full refresh with overwrite, or append with dedupe on the key.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
