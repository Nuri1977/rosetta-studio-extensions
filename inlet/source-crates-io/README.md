# Inlet source: crates.io

Reads public package data of Rust crates from [crates.io](https://crates.io/) into a warehouse: the details of the crates you name (description, links, total and recent downloads, newest version, keywords, categories), every version they published (when, yanked, licence, size, Rust version, edition, publisher) and the daily downloads of each version over the last 90 days.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from crates.io's API documentation, in the shape it documents. This source has **not been run against a real crates.io account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-crates-io-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → crates.io**, and fill in the form.

## Signing in

Nothing: the crates.io API is public and needs no key. Its data access policy asks for a user agent that says who calls and for about one call a second; this source sends a user agent, with the contact in the settings if you give one, and the core waits and tries again when it is told to slow down.

**Test source** reads the first crate in the settings, so a misspelt name shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Crates | required | Crate names separated by commas, such as serde or tokio. |
| Contact | none | An email address or web page added to the user agent of every call, as the crates.io data access policy asks. Empty sends no contact. |
| Start date | none | The first day of downloads to keep. crates.io gives the last 90 days, so an empty date keeps them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `crates` | `id` |  | One row per crate: description, homepage, documentation, repository, total and recent downloads, max, stable and newest version, keywords, categories, created and changed |
| `versions` | `id` |  | One row per version: number, created and changed, downloads, yanked and why, licence, size, Rust version, edition, publisher, checksum and features |
| `version_downloads` | `version_id`, `date` | `date` | One row per version and day: the downloads that day, for the last 90 days |

crates.io gives daily downloads per version for the last 90 days only, so sync at least that often to keep a full history; each sync keeps the last three days again, since a day's count can grow after it ends. For bulk reads of every crate, crates.io asks that you use its database dump instead of the API.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
