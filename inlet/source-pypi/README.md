# Inlet source: PyPI

Reads public package data from [PyPI](https://pypi.org/), the Python Package Index, into a warehouse: the details of the projects you name (latest version, summary, license, Python versions, dependencies, links), every release they published (when, how many files, yanked or not, wheel or source), every file they uploaded (size, hashes) and the known vulnerabilities PyPI lists for them.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from PyPI's API documentation, in the shape it documents. This source has **not been run against a real PyPI account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pypi-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → PyPI**, and fill in the form.

## Signing in

Nothing: the PyPI JSON API is public and needs no key. Names are matched as PyPI matches them, so Demo_HTTP and demo-http are the same project.

**Test source** reads the first project in the settings, so a misspelt name shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Projects | required | Project names separated by commas, such as requests or dbt-core. |
| Index address | `https://pypi.org` | The package index that answers the PyPI JSON API. Change it only for a mirror that serves /pypi/<project>/json. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `name` |  | One row per project: latest version, summary, license, author, Python versions, home page, links, keywords, classifiers, dependencies and how many releases it has |
| `releases` | `project`, `version` |  | One row per project and version: first upload time, file count, total size, yanked and why, Python versions, and whether it has a wheel and a source file |
| `files` | `project`, `filename` |  | One row per uploaded file: version, type, Python tag, size, upload time, SHA-256 and MD5, yanked and download address |
| `vulnerabilities` | `project`, `id` |  | One row per project and known vulnerability: id, aliases such as CVE ids, details, versions that fix it, link and source |

Every stream reads the same project document once per project, which lists every release, so a big project's document can be large. PyPI's JSON API does not give download counts.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
