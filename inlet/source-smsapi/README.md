# Inlet source: SMSAPI

Reads an [SMSAPI](https://www.smsapi.com/) messaging account into a warehouse: the contact book with its groups, the blacklisted numbers, the sender names and the subusers with their points.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SMSAPI's API documentation, in the shape it documents. This source has **not been run against a real SMSAPI account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-smsapi-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SMSAPI**, and fill in the form.

## Signing in

An **OAuth token** sent as a bearer token. Make one in the SMSAPI customer portal under Settings → API tokens (OAuth), with the contacts and SMS scopes, and pick the platform (smsapi.com or smsapi.pl) it was made on.

**Test source** reads the account profile.

## Settings

| Field | Default | Notes |
|---|---|---|
| OAuth token | required | Kept in Studio's keystore. An SMSAPI OAuth token with the contacts and SMS scopes: Settings → API tokens (OAuth) in the customer portal. |
| Platform | `smsapi.com` | smsapi.com for the international platform, smsapi.pl for the Polish one; the token works only on the platform where it was made. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `profile` | `username` |  | The account: user name, type and points left |
| `contacts` | `id` |  | One row per contact, 100 per page, with its groups as JSON |
| `groups` | `id` |  | One row per contact group |
| `blacklist` | `id` |  | One row per blacklisted phone number |
| `sender_names` | `sender` |  | One row per sender name and its status |
| `subusers` | `id` |  | One row per subuser, with their points as JSON |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
