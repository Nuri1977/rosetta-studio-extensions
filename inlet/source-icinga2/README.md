# Inlet source: Icinga 2

Reads the hosts, services, downtimes and comments of an [Icinga 2](https://icinga.com) monitoring server into a warehouse, through its REST API (`/v1/objects`). Icinga runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Icinga's API documentation, in the shape it documents. This source has **not been run against a real Icinga account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-icinga2-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Icinga 2**, and fill in the form.

## Signing in

**Icinga 2 API address**: the address of the API, usually port 5665, such as `https://icinga.example.com:5665`. Studio must be able to reach it, and the server's certificate must be one Studio trusts (Icinga's own CA is not, unless you add it to the system).

**API user** and **Password**: an `ApiUser` from `api-users.conf`, with permissions `status/query` and `objects/query/Host`, `objects/query/Service`, `objects/query/Downtime` and `objects/query/Comment`.

**Test source** reads `/v1/status/IcingaApplication`. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Icinga 2 API address | required | The address of the Icinga 2 API, such as https://icinga.example.com:5665. |
| API user | required | An ApiUser from api-users.conf. |
| Password | required | Kept in Studio's keystore. That API user's password. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `hosts` | `name` |  | Hosts, with their state (0 up, 1 down), last check and custom vars |
| `services` | `name` |  | Services, keyed by host!service, with their state (0 OK, 1 warning, 2 critical, 3 unknown) |
| `downtimes` | `name` |  | Scheduled downtimes |
| `comments` | `name` |  | Comments and acknowledgements on hosts and services |

Icinga 2 does not page object lists, so every stream is read whole on each sync. Check times come as Unix seconds and are written as timestamps.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
