# Inlet source: GLPI

Reads the tickets, computers, software, users, groups and entities of a [GLPI](https://glpi-project.org/) service desk into a warehouse, through GLPI's REST API (`apirest.php`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from GLPI's API documentation, in the shape it documents. This source has **not been run against a real GLPI account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-glpi-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GLPI**, and fill in the form.

## Signing in

**GLPI address**: the address of the server, such as `https://glpi.example.com`. The REST API must be on, with **Enable login with external token** (**Setup → General → API**).

**User API token**: from the user's preferences **→ Remote access keys → API token**. The source opens a session with it (`initSession`), and reads with that user's rights and active profile.

**App token**: the token of the API client under **Setup → General → API**, if that client has one.

**Test source** opens a session and names the user. Both tokens are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| GLPI address | required | The address of your GLPI server, such as https://glpi.example.com (without /apirest.php). |
| User API token | required | Kept in Studio's keystore. The API token of a GLPI user, from their preferences → Remote access keys → API token. It reads with that user's rights. |
| App token | none | Kept in Studio's keystore. The app token of the API client (Setup → General → API), if that client has one. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tickets` | `id` |  | Tickets (status 1 new to 6 closed, type 1 incident or 2 request), with IDs of their category, location and people |
| `computers` | `id` |  | Computers in the asset inventory |
| `software` | `id` |  | Software in the inventory |
| `users` | `id` |  | Users (passwords are never sent by GLPI) |
| `groups` | `id` |  | Groups |
| `entities` | `id` |  | Entities |

Linked records (category, location, model and so on) are kept as their IDs. Every stream is read whole each sync, 100 records a range, oldest ID first.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
