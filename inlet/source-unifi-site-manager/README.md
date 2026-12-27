# Inlet source: UniFi Site Manager

Reads the hosts (UniFi consoles), sites, devices and ISP metrics of a UniFi account into a warehouse, through the cloud [UniFi Site Manager API](https://developer.ui.com) at `api.ui.com`. It covers every console the account can see, without reaching each console on its own network.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from UniFi's API documentation, in the shape it documents. This source has **not been run against a real UniFi account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-unifi-site-manager-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → UniFi Site Manager**, and fill in the form.

## Signing in

**API key**: sign in at unifi.ui.com, open **Settings** → **API** and create a key. It is sent in the `X-API-Key` header and kept in Studio's keystore. The key sees what its account sees.

**ISP metric period**: `1h` reads hourly ISP metrics for the last 30 days; `5m` reads five-minute metrics for the last 24 hours.

**Test source** reads the first host.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from unifi.ui.com → Settings → API (Site Manager). |
| ISP metric period | `1h` | Read ISP metrics by the hour (1h, the last 30 days) or by five minutes (5m, the last 24 hours). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `hosts` | `id` |  | Every UniFi console the account can see |
| `sites` | `site_id` |  | Every site, with its counts |
| `devices` | `id` |  | Every device, with the console it belongs to |
| `isp_metrics` | `host_id`, `site_id`, `metric_time` |  | WAN latency, speed, packet loss and uptime, one row per site and period |

Site Manager's API has no change filter, so every stream is read whole on each sync. `isp_metrics` comes from an early access endpoint of the API (`/ea/`), which UniFi may still change.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
