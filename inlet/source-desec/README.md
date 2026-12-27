# Inlet source: deSEC

Reads the domains and DNS record sets of a [deSEC](https://desec.io) DNS hosting account into a warehouse, through its REST API (`desec.io/api/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from deSEC's API documentation, in the shape it documents. This source has **not been run against a real deSEC account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-desec-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → deSEC**, and fill in the form.

## Signing in

**API token**: log in at desec.io, open **Token Management** and add a token; copy its secret when it is shown. A token without management rights is enough.

**Test source** reads the account. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. At desec.io, log in → Token Management → + (copy the secret when it is shown). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `domains` | `name` |  | Domains, with minimum TTL and when they were last published |
| `rrsets` | `domain`, `subname`, `type` |  | DNS record sets of each domain, one row per name and type, with the records as a list |

Lists ask for cursor paging and follow the `Link` header, so long record lists (over 500) are read in pages. There is no changed-since filter, so both streams are a full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
