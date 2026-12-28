# Inlet source: Libraries.io

Reads open source packages you pick from many package managers (npm, PyPI, Maven, RubyGems, NuGet and more), with their details, every version and the dependencies of the latest one, and the packages that match a search, into a warehouse, through the [Libraries.io API](https://libraries.io/api).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Libraries.io's API documentation, in the shape it documents. This source has **not been run against a real Libraries.io account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-libraries-io-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Libraries.io**, and fill in the form.

## Signing in

Libraries.io needs a free **API key**: sign in to Libraries.io and copy the key from your account settings; it is 32 letters and digits. List **Packages** as platform/name (like npm/react, pypi/requests), fill in **Search words**, or both.

**Test source** runs a one-result search.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your Libraries.io API key, 32 letters and digits, from your Libraries.io account settings. |
| Packages | none | Packages to read, as platform/name separated by commas, like npm/react, pypi/requests, npm/@babel/core. |
| Search words | none | Also read the packages that match these words, like dataframe. Empty leaves the search stream out. |
| Search platforms | none | Only search these package managers, separated by commas, like NPM,Pypi. |
| Most search results | `500` | Stop the search once this many packages are read, best match first; it reads 100 a page, so it can read up to 99 more. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `platform`, `name` |  | One row per package you list: description, links, language, licenses, latest release, stars, forks, rank and how many packages and repositories depend on it |
| `project_versions` | `platform`, `name`, `number` |  | Every version of each package and when it was published |
| `dependencies` | `platform`, `name`, `dependency_platform`, `dependency_name`, `kind` |  | The dependencies of the latest version of each package: requirement, latest version, kind and whether it is outdated or deprecated |
| `search_results` | `platform`, `name` |  | The packages that match the search, best match first, until Most search results are read |

Every stream is read whole on each sync. Libraries.io allows 60 requests a minute; the core waits and tries again when it says to slow down.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
