# Inlet source: Bitwarden

Reads the members, groups, collections, policies and event logs of a [Bitwarden](https://bitwarden.com/) organization into a warehouse, through Bitwarden's Public API. It reads no vault items and no secrets.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bitwarden's API documentation, in the shape it documents. This source has **not been run against a real Bitwarden account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bitwarden-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bitwarden**, and fill in the form.

## Signing in

**Server**: `us` (bitwarden.com), `eu` (bitwarden.eu) or `self-hosted`, with the **Self-hosted address** filled in.

**Client ID** and **Client secret**: the organization API key, shown to an organization owner under **Admin Console → Settings → Organization info → View API key**. The source trades them for an access token (OAuth client credentials, scope `api.organization`) at the identity server, and keeps it until it runs out.

**Test source** lists the collections. The client secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server | `us` | us for bitwarden.com, eu for bitwarden.eu, or self-hosted for your own server. |
| Self-hosted address | none | Only for a self-hosted server: its address, such as https://vault.example.com. |
| Client ID | required | The organization API key's client_id (organization.…), from Admin Console → Settings → Organization info → View API key. Needs an organization owner. |
| Client secret | required | Kept in Studio's keystore. The organization API key's client_secret. |
| Start date | none | Read events from this date on in the first sync, such as 2026-12-01. Leave empty for the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `members` | `id` |  | Members of the organization, with their role (type), status and two-step sign-in |
| `groups` | `id` |  | Groups and the collections they reach |
| `collections` | `id` |  | Collections (names are encrypted, so only IDs and groups) |
| `policies` | `id` |  | Organization policies and their settings |
| `events` | `id` | `date` | Event logs (sign-ins, item and member changes); read from the newest event on |

Event logs have no ID of their own, so `id` joins the date, type and the IDs the event names. Bitwarden keeps event logs on Teams and Enterprise plans only.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
