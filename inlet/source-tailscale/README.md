# Inlet source: Tailscale

Reads the devices, users, auth keys and webhooks of a [Tailscale](https://tailscale.com) tailnet into a warehouse, through the Tailscale API (`https://api.tailscale.com/api/v2`). Keys are listed by id and settings only; the secret key is never returned by the API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tailscale's API documentation, in the shape it documents. This source has **not been run against a real Tailscale account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tailscale-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tailscale**, and fill in the form.

## Signing in

**API access token**: in the Tailscale admin console, **Settings → Keys → Generate access token**. It starts with `tskey-api-`, is sent as `Authorization: Bearer <token>`, has the rights of the user who made it and expires after the days you pick (90 at most), so make a new one before then.

**Tailnet**: leave `-` to read the tailnet the token belongs to, or give the tailnet ID from **Settings → General**.

**Test source** lists the devices. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API access token | required | Kept in Studio's keystore. In the Tailscale admin console, Settings → Keys → Generate access token. It starts with tskey-api- and expires after the days you pick. |
| Tailnet | `-` | The tailnet ID from Settings → General, or leave - for the tailnet the token belongs to. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `devices` | `id` |  | Every device, with its addresses, tags, routes and connectivity as JSON |
| `users` | `id` |  | Members and shared users of every role |
| `keys` | `id` |  | Auth keys and API access tokens: type, owner, expiry and revocation |
| `webhooks` | `endpoint_id` |  | Webhook endpoints and what they subscribe to |

The API answers each list in one page, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
