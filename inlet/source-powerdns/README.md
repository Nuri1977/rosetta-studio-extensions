# Inlet source: PowerDNS

Reads the servers, zones, record sets, DNSSEC keys and statistics of a [PowerDNS Authoritative Server](https://doc.powerdns.com/authoritative/) into a warehouse, through its built-in HTTP API (`/api/v1`). PowerDNS runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from PowerDNS's API documentation, in the shape it documents. This source has **not been run against a real PowerDNS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-powerdns-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → PowerDNS**, and fill in the form.

## Signing in

**API address**: the address of the PowerDNS web server, such as `http://ns1.example.com:8081`. Turn the API on in `pdns.conf` with `api=yes`, `webserver=yes` and a `webserver-allow-from` that lets Studio in.

**API key**: the `api-key` set in `pdns.conf`. It is sent in the `X-API-Key` header and kept in Studio's keystore.

**Server ID**: PowerDNS calls its own server `localhost`; leave it as is unless you read through a proxy that names servers.

**Test source** reads the server's details.

## Settings

| Field | Default | Notes |
|---|---|---|
| API address | required | The address of the PowerDNS web server, such as http://ns1.example.com:8081. |
| API key | required | Kept in Studio's keystore. The api-key set in pdns.conf. |
| Server ID | `localhost` | The server to read; PowerDNS calls its own server localhost. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `servers` | `id` |  | The servers the API knows |
| `zones` | `id` |  | Every zone, with kind, serials and DNSSEC flags |
| `record_sets` | `zone_id`, `name`, `type` |  | Every record set (name and type) of each zone, with its records and comments |
| `cryptokeys` | `zone_id`, `id` |  | DNSSEC keys of each signed zone, without private keys |
| `statistics` | `name` |  | The server's counters; single values in value, map and ring statistics in values |

PowerDNS's API has no paging or change filter, so every stream is read whole on each sync. `record_sets` asks for one zone at a time, so a server with many zones makes as many requests.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
