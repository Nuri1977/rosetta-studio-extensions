# Inlet source: Site24x7

Reads the monitors, monitor groups, current status, maintenance windows, notification and location profiles, users and user groups of a [Site24x7](https://www.site24x7.com/) account into a warehouse, through the Site24x7 REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Site24x7's API documentation, in the shape it documents. This source has **not been run against a real Site24x7 account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-site24x7-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Site24x7**, and fill in the form.

## Signing in

Site24x7 signs in with Zoho accounts, through OAuth:

1. In the Zoho API console of your data center (`api-console.zoho.com`, `.eu`, `.in`, `.com.au`, `.jp`, `zohocloud.ca` or `.com.cn`), make a **Self Client** and note its **Client ID** and **Client secret**.
2. Under **Generate Code**, ask for the scope `Site24x7.Account.Read,Site24x7.Admin.Read,Site24x7.Reports.Read` and exchange the code for a **refresh token** (a `POST` to `/oauth/v2/token` with `grant_type=authorization_code`).
3. Pick the **Data center** your Site24x7 account is in, and fill in the three values.

The hook trades the refresh token for an access token, sent as `Authorization: Zoho-oauthtoken …`, and keeps it for its hour. **Test source** lists the monitors. The secret and refresh token are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Data center | `us` | Where your account is hosted: the end of the address you sign in at (site24x7.com is us, site24x7.eu is eu, site24x7.in is in, site24x7.net.au is au, site24x7.jp is jp, site24x7.ca is ca, site24x7.cn is cn). |
| Client ID | required | The client ID of a Self Client made in the Zoho API console (api-console.zoho.<data center>). |
| Client secret | required | Kept in Studio's keystore. The Self Client's client secret. |
| Refresh token | required | Kept in Studio's keystore. A refresh token for the Self Client with the scope Site24x7.Account.Read,Site24x7.Admin.Read,Site24x7.Reports.Read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `monitors` | `monitor_id` |  | Monitors and their settings |
| `monitor_groups` | `group_id` |  | Monitor groups |
| `current_status` | `monitor_id` |  | The latest status of every monitor (0 down, 1 up, 2 trouble, 5 suspended, 7 maintenance and so on) |
| `maintenance` | `maintenance_id` |  | Scheduled maintenance windows |
| `notification_profiles` | `profile_id` |  | Notification profiles |
| `location_profiles` | `profile_id` |  | Location profiles |
| `users` | `user_id` |  | Users of the account |
| `user_groups` | `user_group_id` |  | User groups (alert contacts) |

Site24x7's lists are not paged, so each stream is read in one request each sync. Reports and outage history are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
