# Inlet source: Request Tracker

Reads the tickets, queues, users, groups and custom fields of a [Request Tracker](https://bestpractical.com/request-tracker) (RT) server into a warehouse, through its REST 2.0 API (`/REST/2.0`). RT runs on your own server, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Request Tracker's API documentation, in the shape it documents. This source has **not been run against a real Request Tracker account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-request-tracker-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Request Tracker**, and fill in the form.

## Signing in

**RT address**: the address of your RT server, such as `https://rt.example.com`. RT 5 has the REST 2.0 API built in; RT 4.4 needs the RT::Extension::REST2 extension.

**Auth token**: in RT, **Logged in as** → **Settings** → **Auth Tokens** → **Create**. It is sent as `Authorization: token …` and kept in Studio's keystore. The token sees what its user sees; reading users and groups needs a privileged user.

**Ticket search**: a TicketSQL search, such as `Queue = 'General'`, to read only some tickets.

**Test source** asks RT for its version.

## Settings

| Field | Default | Notes |
|---|---|---|
| RT address | required | The address of your RT server, such as https://rt.example.com (RT 5 or RT 4.4 with the REST 2 API). |
| Auth token | required | Kept in Studio's keystore. A token from Logged in as → Settings → Auth Tokens → Create. |
| Ticket search | none | A TicketSQL search that limits the tickets read, such as Queue = 'General'. Leave empty for every ticket the token's user may see. |
| Start date | none | Read tickets updated since this date on the first sync, such as 2026-01-01. Leave empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tickets` | `id` | `last_updated` | Tickets, with their queue, owner, requestors, times and status |
| `queues` | `id` |  | Queues and their addresses |
| `users` | `id` |  | Users |
| `groups` | `id` |  | User-defined and system groups |
| `custom_fields` | `id` |  | Custom fields |

Tickets are read from a day before the last update the last sync saw (TicketSQL searches by day). The other streams are read whole on each sync. Unset ticket dates (RT's 1970-01-01) are read as empty.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
