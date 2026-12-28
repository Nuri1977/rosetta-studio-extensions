# Inlet source: Mews

Reads the reservations, customers and resources (rooms and other spaces) of a [Mews](https://www.mews.com/) property into a warehouse, through the Mews Connector API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mews's API documentation, in the shape it documents. This source has **not been run against a real Mews account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mews-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mews**, and fill in the form.

## Signing in

**Client token** and **Access token**: Mews gives the client token to an integration partner, and the property's access token comes from the integration's page in Mews Operations (Marketplace). For a trial, the Connector API docs publish demo tokens for the **demo** environment.

Every call is a POST with both tokens and a **Client name** in the body. **Test source** reads the property's configuration. Both tokens are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Client token | required | Kept in Studio's keystore. The client token Mews gives an integration partner (or the demo client token from the Connector API docs). |
| Access token | required | Kept in Studio's keystore. The property's access token: Marketplace → the integration's page in Mews Operations. |
| Environment | `production` | production (api.mews.com) or demo (api.mews-demo.com). |
| Client name | `Rosetta Inlet 1.0` | The name and version sent as Client in every request. |
| Start date | none | Read reservations and customers changed on or after this day (YYYY-MM-DD). Empty for the last year. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `reservations` | `id` | `updated_utc` | Reservations, with their state, dates, booker, resource and rate |
| `customers` | `id` | `updated_utc` | Customers (guest profiles), without documents or addresses |
| `resources` | `id` |  | Resources: rooms and other bookable spaces, with their state |

Mews allows an UpdatedUtc interval of at most three months, so reservations and customers are read in 90-day windows from the start date (the last year when it is empty). Pick incremental with append and dedupe for those two.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
