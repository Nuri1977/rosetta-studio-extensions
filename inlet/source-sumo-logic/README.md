# Inlet source: Sumo Logic

Reads the users, roles, collectors, partitions and dashboards of a [Sumo Logic](https://www.sumologic.com) organization into a warehouse, through the Sumo Logic API (`api.<deployment>.sumologic.com/api`). It reads the organization's setup, not log data or search results.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Sumo Logic's API documentation, in the shape it documents. This source has **not been run against a real Sumo Logic account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sumo-logic-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Sumo Logic**, and fill in the form.

## Signing in

**Deployment**: where your organization is hosted, as in the address you use: `service.us2.sumologic.com` is `us2`, `service.sumologic.com` is `us1`.

**Access ID** and **Access key**: in Sumo Logic, **Administration → Security → Access Keys**, or **Preferences → Personal Access Keys**, then **Add Access Key**. The key is shown once. Users and roles need an access key of a user who may see them.

**Test source** lists one user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Deployment | `us1` | Where your organization is hosted, as in your Sumo Logic address (service.us2.sumologic.com is us2; service.sumologic.com is us1). |
| Access ID | required | In Sumo Logic, Administration → Security → Access Keys (or your Preferences → Personal Access Keys) → Add Access Key. |
| Access key | required | Kept in Studio's keystore. Shown once with the access ID. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Users, with roles, status and last sign-in |
| `roles` | `id` |  | Roles, with capabilities and members |
| `collectors` | `id` |  | Collectors, with type, version and whether they are alive |
| `partitions` | `id` |  | Log partitions, with routing, tier and retention |
| `dashboards` | `id` |  | Dashboards (the new dashboard kind) |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
