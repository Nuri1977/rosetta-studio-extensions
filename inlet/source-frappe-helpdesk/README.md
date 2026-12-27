# Inlet source: Frappe Helpdesk

Reads the tickets, agents, teams, customers and knowledge base articles of a [Frappe Helpdesk](https://frappe.io/helpdesk) site, self-hosted or on Frappe Cloud, into a warehouse, through the Frappe framework's REST API. It only reads: it never replies to, assigns or closes a ticket.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Frappe Helpdesk's API documentation, in the shape it documents. This source has **not been run against a real Frappe Helpdesk account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-frappe-helpdesk-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Frappe Helpdesk**, and fill in the form.

## Signing in

**Site address**: your Helpdesk site, such as `https://support.example.com`. **API key** and **API secret**: made for a user who can read Helpdesk tickets, under **My Settings → API Access → Generate Keys**. They are sent as `Authorization: token key:secret`, as Frappe asks.

**Test source** asks who is signed in. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site address | required | The address of your Helpdesk site, such as https://support.example.com or https://mycompany.frappe.cloud. |
| API key | required | The API key of a user who can read Helpdesk tickets, made under My Settings → API Access → Generate Keys (or by an admin on the user’s page). |
| API secret | required | Kept in Studio's keystore. The API secret shown once with that key. |
| Start date | none | Read tickets changed from this date on in the first sync, such as 2026-01-01. Leave empty for every ticket. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tickets` | `name` | `modified` | Tickets changed from the start date on, with status, priority, team, customer and SLA dates |
| `agents` | `name` |  | Every agent |
| `teams` | `name` |  | Every team |
| `customers` | `name` |  | Every customer |
| `articles` | `name` |  | Every knowledge base article |

Tickets are read from the newest change seen, oldest first, with a `modified` filter. The other streams are read whole on each sync. Frappe gives times in the site's own time zone without a zone mark; they are stored as given, read as UTC.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
