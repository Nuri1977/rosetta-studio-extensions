# Inlet source: NextDNS

Reads the profiles, DNS query logs and query analytics (top domains, blocked and allowed counts, devices and protocols) of a [NextDNS](https://nextdns.io) account into a warehouse, through the NextDNS API (`api.nextdns.io`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NextDNS's API documentation, in the shape it documents. This source has **not been run against a real NextDNS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nextdns-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NextDNS**, and fill in the form.

## Signing in

**API key**: at the bottom of your account page on my.nextdns.io. It is sent in the `X-Api-Key` header and kept in Studio's keystore. It sees every profile your account sees.

**Profile IDs**: to read only some profiles, give their IDs (the code in the profile's address, such as `abc123`), with commas.

**Test source** lists the profiles.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. The API key at the bottom of your NextDNS account page (my.nextdns.io/account). |
| Profile IDs | none | Read only these profiles, as IDs with commas, such as abc123,def456. Leave empty for every profile the key can see. |
| Start date | none | Read query logs from this date on the first sync, such as 2026-12-01. Leave empty for all the logs NextDNS keeps. |
| Analytics days | `30` | How many days back the analytics streams count queries. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `profiles` | `id` |  | Every profile the key can see |
| `logs` | `profile_id`, `timestamp`, `domain`, `client_ip`, `device_id`, `status` | `timestamp` | Each DNS query, oldest first, with its device and why it was blocked or allowed |
| `analytics_domains` | `profile_id`, `domain` |  | Queries per domain over the last days |
| `analytics_status` | `profile_id`, `status` |  | Queries per status (default, blocked, allowed) |
| `analytics_devices` | `profile_id`, `device_id` |  | Queries per device |
| `analytics_protocols` | `profile_id`, `protocol` |  | Queries per protocol (DNS-over-HTTPS and the rest) |

Query logs are read again from an hour before the newest log time saved by the last sync, and kept once each by profile, time, domain, client address, device and status. The analytics streams are counted again for the last days on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
