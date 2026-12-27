# Inlet source: Gcore CDN

Reads the CDN setup of a [Gcore](https://gcore.com/) account into a warehouse: every CDN resource with its delivery domains, status, origin group, HTTPS and shielding, the origin groups and their origins, and the rules set on each resource.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Gcore's API documentation, in the shape it documents. This source has **not been run against a real Gcore account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gcore-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Gcore CDN**, and fill in the form.

## Signing in

A **permanent API token**, sent as Authorization: apikey followed by the token. Make one in the Gcore Customer Portal under Profile → API tokens; a read-only role is enough.

**Test source** reads one CDN resource.

## Settings

| Field | Default | Notes |
|---|---|---|
| Permanent API token | required | Kept in Studio's keystore. A Gcore permanent API token: Profile → API tokens → Create token (a read-only role is enough). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `cdn_resources` | `id` |  | CDN resources: primary and secondary delivery domains, status (active, suspended, processed, deleted), origin group, origin protocol, HTTPS and shielding, and the resource options |
| `origin_groups` | `id` |  | Origin groups with their origins (sources), backup flags and fail-over cases |
| `resource_rules` | `id` |  | Rules of each CDN resource: the path pattern, its type, weight and option overrides |

Resources and origin groups are read 100 a page by following next; the rules are read per resource. Every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
