# Inlet source: iContact

Reads an [iContact](https://www.icontact.com/) email marketing account into a warehouse: the contacts with their status, the lists and who is subscribed to each, the segments, and the campaigns and messages sent.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from iContact's API documentation, in the shape it documents. This source has **not been run against a real iContact account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-icontact-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → iContact**, and fill in the form.

## Signing in

The iContact API 2.2 headers: the **application ID** of an app registered under iContact Integrations, your **user name**, and the **application password** set for that app (not your login password), with the **account ID** and **client folder ID** shown on the same page.

**Test source** reads the account.

## Settings

| Field | Default | Notes |
|---|---|---|
| Application ID | required | The application ID (API-AppId) of an app registered under Settings and Billing > iContact Integrations. |
| Username | required | Your iContact user name (API-Username). |
| Application password | required | Kept in Studio's keystore. The password set for that application (API-Password), not your login password. |
| Account ID | required | Your iContact account ID, shown on the integrations page. |
| Client folder ID | required | The client folder ID, shown beside the account ID. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `contact_id` |  | One row per contact, with its status and bounce count |
| `lists` | `list_id` |  | One row per list |
| `subscriptions` | `subscription_id` |  | One row per contact on a list, with its status |
| `segments` | `segment_id` |  | One row per segment of a list |
| `campaigns` | `campaign_id` |  | One row per campaign (sender settings) |
| `messages` | `message_id` |  | One row per message, with its subject and campaign |

Every stream is read whole on each sync, 500 at a time by offset.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
