# Inlet source: Kolide (1Password Device Trust)

Reads the devices, people, issues, checks and audit log of a [Kolide](https://www.kolide.com) account, now 1Password Device Trust, into a warehouse, through the Kolide API. It only reads: it never exempts an issue, refreshes a check or removes a device.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Kolide's API documentation, in the shape it documents. This source has **not been run against a real Kolide account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kolide-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kolide (1Password Device Trust)**, and fill in the form.

## Signing in

**API key**: an API key from **Settings → Developers → API Keys**. Only admins with Full Access can make one; give it read-only access. It is sent as a bearer token, with the `X-Kolide-Api-Version: 2026-04-07` header.

**Test source** reads one person. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from Settings → Developers → API Keys. Only admins with Full Access can make one; a read-only key is enough. |
| Start date | none | Read audit log entries from this date on the first sync, such as 2026-12-01. Leave empty for the whole audit log. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `devices` | `id` |  | Every device, with its owner, operating system and authentication state |
| `people` | `id` |  | Every person, and whether they have a registered device |
| `issues` | `id` |  | Issues found on devices, with when they were detected and resolved |
| `checks` | `id` |  | Every check, with its platforms, tags and how many devices pass |
| `audit_logs` | `id` | `timestamp` | The account's audit log, from the start date on |

The audit log is read from after the newest entry seen. The other streams are read whole on each sync, so a resolved issue shows its new state.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
