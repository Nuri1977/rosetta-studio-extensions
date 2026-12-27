# Inlet source: Huntress

Reads the organizations, agents, incident reports, summary reports and billing reports of a [Huntress](https://www.huntress.com) account (a managed service provider's or a single company's) into a warehouse, through the Huntress API (`https://api.huntress.io/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Huntress's API documentation, in the shape it documents. This source has **not been run against a real Huntress account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-huntress-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Huntress**, and fill in the form.

## Signing in

**API key** and **API secret**: in the Huntress portal, your account menu → **API Credentials → Setup** (or Generate). The key starts with `hk_`; the secret is shown once. They are sent as HTTP Basic auth. Only account admins can make them.

**Test source** reads the account. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | In the Huntress portal, your account menu → API Credentials → Setup / Generate. Starts with hk_. |
| API secret | required | Kept in Studio's keystore. The secret key shown once beside the API key. |
| Start date | none | Only read incident reports changed on or after this day. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `id` |  | Organizations (the companies an MSP looks after), with agent and incident counts |
| `agents` | `id` |  | Every agent, with its host, OS, Defender and firewall status |
| `incident_reports` | `id` | `updated_at` | Incident reports, with indicators and remediations as JSON |
| `reports` | `id` |  | Monthly and quarterly summary reports and their links |
| `billing_reports` | `id` |  | Billing reports per period |

Every stream is read 500 at a time, following the API's `next_page_token`. Incident reports are read only from where the last sync stopped, with `updated_at_min`; the others are read whole on each sync. The API allows 60 calls a minute, and the core waits when it says to.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
