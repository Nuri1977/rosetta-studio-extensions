# Inlet source: Raisely

Reads the campaigns, donations, fundraising profiles and users of a [Raisely](https://raisely.com/) organisation into a warehouse, through its API v3.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Raisely's API documentation, in the shape it documents. This source has **not been run against a real Raisely account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-raisely-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Raisely**, and fill in the form.

## Signing in

**API secret key**: in Raisely, **Settings → API & Webhooks**, then copy the organisation's secret key. It is sent as a bearer token.

**Test source** counts the campaigns. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API secret key | required | Kept in Studio's keystore. An organisation API secret key: Settings → API & Webhooks in Raisely. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `campaigns` | `uuid` |  | Campaigns, with goal and total in cents |
| `donations` | `uuid` |  | Donations, amounts in cents, with their campaign, profile and user |
| `profiles` | `uuid` |  | Fundraising pages of people and teams |
| `users` | `uuid` |  | Supporters |

Every stream is read whole each sync, oldest first; pick full refresh with overwrite, or append with dedupe on `uuid`. Amounts are in cents, as the API gives them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
