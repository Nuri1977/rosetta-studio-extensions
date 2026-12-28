# Inlet source: Hex.pm

Reads public package data from [Hex.pm](https://hex.pm/), the package manager of the Elixir and Erlang ecosystem, into a warehouse: the details of the packages you name (description, licenses, latest versions, all-time, recent, weekly and daily downloads), every release they published (when, whether it has docs, retired and why) and their owners.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Hex.pm's API documentation, in the shape it documents. This source has **not been run against a real Hex.pm account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-hex-pm-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Hex.pm**, and fill in the form.

## Signing in

Nothing is needed for public packages. An optional Hex.pm API key raises the limit on requests; it is sent as it is in the authorization header. The core waits and tries again when Hex.pm says to slow down.

**Test source** reads the first package in the settings, so a misspelt name or a refused key shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Packages | required | Package names separated by commas, such as phoenix or jason. |
| API key | none | Kept in Studio's keystore. Optional. A Hex.pm API key (mix hex.user key generate, or your dashboard) raises the limit on requests. Reading public packages needs none. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `packages` | `name` |  | One row per package: description, licenses, links, latest and latest stable version, downloads (all, recent, week, day), created and changed times, links to the package and its docs, and how many releases it has |
| `releases` | `package`, `version` |  | One row per package and release: published, has docs, retired, retirement reason and message, and its API address |
| `owners` | `package`, `username` |  | One row per package and owner: user name, level (full or maintainer) and profile address; e-mail addresses are left out |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
