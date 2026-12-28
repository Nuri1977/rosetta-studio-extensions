# Inlet source: npm

Reads public package data from the [npm](https://www.npmjs.com/) registry into a warehouse: the details of the packages you name (latest version, license, maintainers, created and changed), every version they published (when, deprecation, Node engine, dependencies, size) and their daily download counts.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from npm's API documentation, in the shape it documents. This source has **not been run against a real npm account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-npm-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → npm**, and fill in the form.

## Signing in

Nothing: the npm registry and download counts API are public and need no key. npm limits how often they can be called, and the core waits and tries again when it is told to slow down. Scoped packages such as @types/node work as written.

**Test source** reads the first package in the settings, so a misspelt name shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Packages | required | Package names separated by commas, such as express or @types/node. |
| Start date | none | The first day of download counts to read. Empty starts a year ago; the API keeps about 18 months, so an older day is moved up to that. |
| Registry address | `https://registry.npmjs.org` | The npm registry to read package details from. Download counts always come from npm's public API. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `packages` | `name` |  | One row per package: description, latest version, license, homepage, repository, keywords, maintainers, version count, created and changed |
| `versions` | `package`, `version` |  | One row per package and version: published, deprecation message, license, Node engine, dependencies, size, file count and tarball |
| `downloads_daily` | `package`, `day` | `day` | One row per package and day: the downloads that day |

The registry document of a big package can be several megabytes, since it lists every version; both the packages and versions streams read it. Download counts are kept for about 18 months, so an older start date is moved up to that, and each sync reads the last three days again, since a day's count can be filled in late.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
