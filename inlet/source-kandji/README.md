# Inlet source: Kandji

Reads the devices, blueprints, directory users and audit log of a [Kandji](https://www.kandji.io) Apple device management tenant into a warehouse, through the Kandji API (`https://<subdomain>.api.kandji.io/api/v1`, or `api.eu.kandji.io` for EU tenants).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Kandji's API documentation, in the shape it documents. This source has **not been run against a real Kandji account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kandji-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kandji**, and fill in the form.

## Signing in

**Subdomain**: the first part of your Kandji address, `acme` for `acme.kandji.io`.

**Region**: `us` or `eu`. **Settings → Access → API URL** shows which: `acme.api.kandji.io` is us, `acme.api.eu.kandji.io` is eu.

**API token**: in Kandji, **Settings → Access → API Token → Add Token**, copy it, then **Configure API Permissions** and tick the reads for devices, blueprints, users and the audit log. It is sent as `Authorization: Bearer <token>`.

**Test source** reads the first device. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Subdomain | required | The first part of your Kandji address: acme for acme.kandji.io. |
| Region | required | Where your tenant is hosted. Settings → Access → API URL shows it: .api.kandji.io is us, .api.eu.kandji.io is eu. |
| API token | required | Kept in Studio's keystore. In Kandji, Settings → Access → API Token → Add Token, then Configure API Permissions: tick the device, blueprint, user and audit log reads. |
| Start date | none | Read audit log events from this day on. Leave empty for the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `devices` | `device_id` |  | Every enrolled device, with its blueprint, user, agent and check-in times |
| `blueprints` | `id` |  | Blueprints and how many devices each has |
| `users` | `id` |  | Users from the directory integrations |
| `audit_events` | `id` | `occurred_at` | The audit log: who changed what, read by `occurred_at` |

Devices, blueprints and users are read whole on each sync, 300 at a time with `limit` and `offset`. The audit log is read from **Start date** (or the last 30 days) the first time, then only events since the last sync, following the API's `next` link.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
