# Inlet source: UpCloud

Reads the servers, private block storages, IP addresses, networks and zones of an [UpCloud](https://upcloud.com) account into a warehouse, through the UpCloud API (`https://api.upcloud.com/1.3`). It is an inventory of what the account runs; it changes nothing.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from UpCloud's API documentation, in the shape it documents. This source has **not been run against a real UpCloud account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-upcloud-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → UpCloud**, and fill in the form.

## Signing in

Either:

1. **API token**: an UpCloud API token (`ucat_…`). It is sent as `Authorization: Bearer …`. Or:
2. **API user name and password**: an UpCloud account or sub-account with API connections allowed (**Control Panel → People →** the user **→ Allow API connections**). A sub-account with read-only rights is enough. They are sent with Basic sign-in.

**Test source** reads the account. The token and password are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | none | Kept in Studio's keystore. An UpCloud API token (ucat_…), made with the API or in the Control Panel. Or leave empty and give an API user name and password below. |
| API user name | none | Only without a token: an UpCloud (sub-)account with API access switched on (Control Panel → People → the user → Allow API connections). |
| API password | none | Kept in Studio's keystore. The password of that user. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `zones` | `id` |  | Every zone UpCloud offers |
| `servers` | `uuid` |  | The account's servers, 100 a page, with tags and labels as JSON |
| `storages` | `uuid` |  | The account's own block storages (disks, backups and private templates), 100 a page |
| `ip_addresses` | `address` |  | The account's IP addresses and the server each is on |
| `networks` | `uuid` |  | The account's networks, with their IP networks and servers as JSON |

The API has no filter for what changed, so every stream is read whole on each sync. Numbers that UpCloud sends as text, such as `core_number` and `memory_amount`, are stored as numbers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
