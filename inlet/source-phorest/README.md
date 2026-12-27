# Inlet source: Phorest

Reads the branches, clients, staff, services and appointments of a [Phorest](https://www.phorest.com/) salon and spa business into a warehouse, through its third-party API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Phorest's API documentation, in the shape it documents. This source has **not been run against a real Phorest account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-phorest-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Phorest**, and fill in the form.

## Signing in

Phorest gives API access on request: you get a **business ID**, an **API username** and an **API password**, and you pick the **region** (EU or US) they set you up in. The username is sent as `global/<username>` with basic auth; `global/` is added when you leave it out. **Branch ID** picks the branch for staff, services and appointments.

**Test source** lists the branches and checks that yours is one of them. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Region | `eu` | eu (api-gateway-eu.phorest.com) or us (api-gateway-us.phorest.com), as Phorest told you. |
| Business ID | required | Your business ID, from Phorest when they set up API access. |
| Branch ID | required | The branch to read staff, services and appointments from (the branches stream lists them). |
| API username | required | The API username from Phorest; global/ is added in front when it is missing. |
| API password | required | Kept in Studio's keystore. The API password from Phorest. |
| Start date | none | Read appointments from this day, and clients changed since it (YYYY-MM-DD). Empty for one year back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `branches` | `branch_id` |  | The business's branches, with their time zone and address |
| `clients` | `client_id` | `updated_at` | Clients changed since the start date, with contact details and marketing consent |
| `staff` | `staff_id` |  | Staff of the branch, with their category |
| `services` | `service_id` |  | Services of the branch, with price and duration |
| `appointments` | `appointment_id` |  | Appointments of the branch from the start date to 30 days ahead, read in 30-day windows |

Clients hold personal details and marketing consent, so keep the warehouse table behind the same access as Phorest. Appointments are read by their date, not by when they changed, so the stream is full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
