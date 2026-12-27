# Inlet source: ilert

Reads the alerts, alert sources, escalation policies, on-call schedules, users, teams, services and status page incidents of an [ilert](https://www.ilert.com) incident management account into a warehouse, through the ilert REST API (`https://api.ilert.com/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ilert's API documentation, in the shape it documents. This source has **not been run against a real ilert account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ilert-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ilert**, and fill in the form.

## Signing in

**API key**: in ilert, your profile → **API Keys → Create API key**. It is sent as `Authorization: Bearer <key>` and reads what its user can see, so use an account admin's key to read the whole account.

**Test source** reads the key's user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In ilert, your profile → API Keys → Create API key (a user key reads what that user can see), or an account admin's key for the whole account. |
| Start date | none | Read alerts reported on or after this day. Leave empty for the last 90 days. |
| Look back (days) | `3` | On each sync, read alerts again from this many days before the last one, to pick up alerts that were accepted or resolved since. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `alerts` | `id` | `report_time` | Alerts, with status, priority, source and who they are assigned to |
| `alert_sources` | `id` |  | Alert sources (integrations) and their escalation policy |
| `escalation_policies` | `id` |  | Escalation policies, with their rules as JSON |
| `schedules` | `id` |  | On-call schedules, with the current and next shift |
| `users` | `id` |  | Users and their roles |
| `teams` | `id` |  | Teams and their members |
| `services` | `id` |  | Services shown on status pages |
| `incidents` | `id` |  | Status page incidents and the services they affect |

Every stream is read 100 at a time with `start-index` and `max-results`. Alerts are read from **Start date** (or the last 90 days) the first time, then from the last alert seen with `from`, going back **Look back** days so that alerts accepted or resolved since are read again; the other streams are read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
