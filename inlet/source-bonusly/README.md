# Inlet source: Bonusly

Reads the bonuses, users and reward redemptions of a [Bonusly](https://bonus.ly/) company into a warehouse, through its API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bonusly's API documentation, in the shape it documents. This source has **not been run against a real Bonusly account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bonusly-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bonusly**, and fill in the form.

## Signing in

**Access token**: in Bonusly, **Settings → Integrations → API**, then make a token. Redemptions need an administrator's token. It is sent as a bearer token.

**Test source** reads the token's own user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access token | required | Kept in Studio's keystore. An API access token: Settings → Integrations → API in Bonusly. Redemptions need an administrator's token. |
| Start date | none | Read bonuses given since this day (YYYY-MM-DD). Empty for one year back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `bonuses` | `id` | `created_at` | Every bonus given, with its giver, receivers, amount and hashtag |
| `users` | `id` |  | Every user, archived ones too, with their balances |
| `redemptions` | `id` |  | Rewards users redeemed their points for (administrators only) |

Bonuses are read from the start date or the last saved one (`start_time`). Users and redemptions are read whole each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
