# Inlet source: Headscale

Reads the nodes, users, API keys and pre-auth keys of a [Headscale](https://headscale.net) server (the self-hosted control server for Tailscale clients) into a warehouse, through its REST API (`/api/v1`). Headscale runs on your own server, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Headscale's API documentation, in the shape it documents. This source has **not been run against a real Headscale account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-headscale-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Headscale**, and fill in the form.

## Signing in

**Headscale address**: the address of your Headscale server, such as `https://headscale.example.com`. Studio must be able to reach it.

**API key**: make one on the server with `headscale apikeys create --expiration 90d`. It is sent as a Bearer token and kept in Studio's keystore.

**Test source** lists the users.

## Settings

| Field | Default | Notes |
|---|---|---|
| Headscale address | required | The address of your Headscale server, such as https://headscale.example.com. |
| API key | required | Kept in Studio's keystore. An API key made with headscale apikeys create. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `nodes` | `id` |  | Every node (machine), with its user, addresses, tags and routes |
| `users` | `id` |  | Every user |
| `api_keys` | `id` |  | API keys by prefix and expiry; the keys themselves are never read |
| `pre_auth_keys` | `id` |  | Pre-auth keys of each user, without the key itself |

Headscale's API has no paging or change filter, so every stream is read whole on each sync. Routes are read as columns of `nodes` (Headscale 0.26 and later); older servers leave those columns empty.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
