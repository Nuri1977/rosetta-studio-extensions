# Inlet source: RubyGems

Reads public gem data from [RubyGems.org](https://rubygems.org/) into a warehouse: the details of the gems you name (latest version, downloads, authors, licenses, links), every version they published (when, downloads, prerelease, Ruby version, platform) and the runtime and development dependencies of their latest version.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from RubyGems.org's API documentation, in the shape it documents. This source has **not been run against a real RubyGems.org account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rubygems-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → RubyGems**, and fill in the form.

## Signing in

Nothing: the RubyGems.org API is public and needs no key. RubyGems.org limits how often it can be called, and the core waits and tries again when it is told to slow down.

**Test source** reads the first gem in the settings, so a misspelt name shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Gems | required | Gem names separated by commas, such as rails or nokogiri. |
| Host | `https://rubygems.org` | The gem host that answers the RubyGems API. Change it only for a server that serves the same /api/v1 answers. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `gems` | `name` |  | One row per gem: latest version and when it came out, platform, authors, description, licenses, all downloads and the latest version's downloads, and its links |
| `versions` | `gem`, `number`, `platform` |  | One row per gem, version and platform: created and built times, downloads, prerelease, summary, authors, licenses, Ruby and RubyGems versions and checksum |
| `dependencies` | `gem`, `kind`, `dependency` |  | One row per gem and dependency of its latest version: runtime or development, and the version requirements |

Gem names are case sensitive on RubyGems.org, so write them as the gem's page does.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
