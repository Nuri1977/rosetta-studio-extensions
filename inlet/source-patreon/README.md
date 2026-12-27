# Inlet source: Patreon

Reads the campaigns, members, tiers and posts of a [Patreon](https://www.patreon.com/) creator into a warehouse, through Patreon's API v2 (JSON:API). Fields in each record's `attributes` land as columns; amounts are in cents.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Patreon's API documentation, in the shape it documents. This source has **not been run against a real Patreon account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-patreon-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Patreon**, and fill in the form.

## Signing in

**Creator access token**: register a client at `patreon.com/portal/registration/register-clients` (API version 2) and copy its **Creator's Access Token**. It is sent as `Authorization: Bearer …`. Patreon makes these tokens run out after about a month; paste a fresh one when **Test source** says it was refused.

**Test source** reads the creator's name. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Creator access token | required | Kept in Studio's keystore. The Creator's Access Token of a client registered at patreon.com/portal/registration/register-clients. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `campaigns` | `id` |  | The creator's campaigns, with patron counts |
| `members` | `id` |  | Members of each campaign, with pledge, charge status and tier IDs |
| `tiers` | `id` |  | Tiers of each campaign, with price and patron count |
| `posts` | `id` |  | Posts of each campaign |

Members carry the email address Patreon gives the creator. Patreon's API has no change filters, so every stream reads in full each time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
