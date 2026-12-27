# Inlet source: Cisco Meraki

Reads the organizations, networks, devices, device statuses, inventory, admins and configuration changes of a [Cisco Meraki](https://meraki.cisco.com/) organization into a warehouse, through the Meraki Dashboard API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Cisco Meraki's API documentation, in the shape it documents. This source has **not been run against a real Cisco Meraki account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-meraki-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Cisco Meraki**, and fill in the form.

## Signing in

**API key**: a Dashboard API key, made under **My profile → API access** in the Meraki dashboard after API access is turned on for the organization (**Organization → Settings**). It is sent as `Authorization: Bearer …` and reads with the rights of the admin who made it.

**Organization ID**: the organization to read. The `organizations` stream lists every organization the key can see.

**API address**: `https://api.meraki.com/api/v1` unless the organization is in a regional cloud.

**Test source** reads the organization's name. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Meraki Dashboard API key, made under My profile → API access in the Meraki dashboard. |
| Organization ID | required | The ID of the organization to read, shown at the bottom of the dashboard page or by GET /organizations. |
| API address | `https://api.meraki.com/api/v1` | The Dashboard API address. Change it only for a regional cloud, such as https://api.meraki.cn/api/v1 in China. |
| Changes from | none | The first sync reads configuration changes made on or after this day. Meraki keeps up to 365 days. Leave empty for the last 365 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `id` |  | Every organization the key can see |
| `networks` | `id` |  | Networks of the organization |
| `devices` | `serial` |  | Devices in the organization's networks |
| `device_statuses` | `serial` |  | Online, alerting or offline status of each device, with its last report |
| `inventory` | `serial` |  | Devices claimed in the organization's inventory, in a network or not |
| `admins` | `id` |  | Dashboard admins of the organization and their access |
| `configuration_changes` | `id` | `ts` | The change log, read from the last change time saved |

Configuration changes have no ID in the API, so the `id` column is made from the change time, admin, network, page and label. Meraki answers 429 when a key sends more than ten calls a second; the source waits as `Retry-After` says.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
