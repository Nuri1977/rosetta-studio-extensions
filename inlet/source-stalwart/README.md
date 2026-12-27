# Inlet source: Stalwart Mail Server

Reads the accounts, groups, mailing lists and domains of a [Stalwart Mail Server](https://stalw.art/) into a warehouse, through Stalwart's management API (`/api/principal`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Stalwart's API documentation, in the shape it documents. This source has **not been run against a real Stalwart account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-stalwart-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Stalwart Mail Server**, and fill in the form.

## Signing in

**Server address**: the address of the Stalwart web admin, such as `https://mail.example.com`.

**User name** and **Password or API key secret**: an administrator account, or an API key made under **Management → Directory → API Keys** (its name and secret). They are sent with HTTP Basic sign-in.

**Test source** counts the domains. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address of the Stalwart web admin, such as https://mail.example.com. |
| User name | required | An administrator account, or the name of an API key made under Management → Directory → API Keys. |
| Password or API key secret | required | Kept in Studio's keystore. That account's password, or the API key's secret. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `accounts` | `id` |  | Individual accounts, with their quota use, groups and roles (never secrets) |
| `groups` | `id` |  | Groups and their members |
| `mailing_lists` | `id` |  | Mailing lists, with their members and external members |
| `domains` | `id` |  | Domains |

Every stream is read whole each sync, 100 principals a page. Passwords and app passwords are never read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
