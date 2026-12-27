# Inlet source: Mailu

Reads the domains, users (mailboxes), aliases, alternative domains and relays of a [Mailu](https://mailu.io/) mail server into a warehouse, through Mailu's REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mailu's API documentation, in the shape it documents. This source has **not been run against a real Mailu account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mailu-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mailu**, and fill in the form.

## Signing in

**Mailu address**: the address of the server, such as `https://mail.example.com`.

**API token**: the `API_TOKEN` in `mailu.env`, with `API=true` so the API is served at `/api/v1`. It is sent as a bearer token. The token can change everything on the server, so keep it safe; this source only reads.

**Test source** lists the domains. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Mailu address | required | The address of your Mailu server, such as https://mail.example.com. |
| API token | required | Kept in Studio's keystore. The API_TOKEN set in mailu.env (with API=true). It reads and changes everything, so keep it safe; this source only reads. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `domains` | `name` |  | Mail domains, with their limits and alternative names |
| `users` | `email` |  | Users (mailboxes), with quota use, forwarding and spam settings (never passwords) |
| `aliases` | `email` |  | Aliases, with their destinations |
| `alternative_domains` | `name` |  | Alternative domain names and the domain they belong to |
| `relays` | `name` |  | Relayed domains and their SMTP servers |

Every stream is read whole each sync; Mailu's API is not paged.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
