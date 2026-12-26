# Inlet source: Atera

Reads the customers, contacts, monitored devices (agents), tickets and alerts of an [Atera](https://www.atera.com) IT management account into a warehouse, through the Atera API v3 (`https://app.atera.com/api/v3`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Atera's API documentation, in the shape it documents. This source has **not been run against a real Atera account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-atera-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Atera**, and fill in the form.

## Signing in

1. **API key**: in Atera, **Admin → Data management → API**; an admin can copy the key there. It is sent in the `X-API-KEY` header.

**Test source** reads the first customer. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Atera, Admin → Data management → API. An admin can copy the key there. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `customers` | `customer_id` |  | Every customer, 50 a page |
| `contacts` | `end_user_id` |  | Customer contacts (end users) |
| `agents` | `agent_id` |  | Devices with the Atera agent, with OS, hardware and last reboot |
| `tickets` | `ticket_id` |  | Tickets, with requester, technician and resolution time |
| `alerts` | `alert_id` |  | Monitoring alerts, open and archived |

Column names are the API's field names in snake case (CustomerID becomes customer_id). Atera writes times without a zone; they are read as UTC. The API has no filter for what changed, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
