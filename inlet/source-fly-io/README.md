# Inlet source: Fly.io

Reads the apps, Machines and volumes of a [Fly.io](https://fly.io) organization into a warehouse, through the Machines API (`https://api.machines.dev/v1`), with an API token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Fly.io's API documentation, in the shape it documents. This source has **not been run against a real Fly.io account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-fly-io-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Fly.io**, and fill in the form.

## Signing in

1. **API token**: run `fly tokens create readonly` (or `fly tokens create org`) in a terminal, or make one under **Tokens** in the Fly.io dashboard. Paste it whole: a token that starts with `FlyV1` is sent as it is, any other as `Authorization: Bearer <token>`.
2. **Organization**: the organization slug, `personal` for your personal organization (the default).

**Test source** lists the organization's apps (`GET /v1/apps?org_slug=<org>`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Fly.io token: fly tokens create readonly (or org) in a terminal, or Tokens in the dashboard. Paste it whole, including FlyV1 when it starts with that. |
| Organization | `personal` | The organization slug to read; personal for your personal organization. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `apps` | `id` |  | Every app of the organization, with its Machine count |
| `machines` | `app_name`, `id` |  | The Machines of each app, with state, region, image and their config as JSON |
| `volumes` | `app_name`, `id` |  | The volumes of each app, with size, region and the Machine they are attached to |

Every stream is read whole on each sync, so `machines` shows each Machine's state at the time of the sync. Destroyed Machines are not listed by the API.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
