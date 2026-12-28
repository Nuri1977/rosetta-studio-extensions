# Inlet source: CKAN

Reads the catalog of a [CKAN](https://ckan.org/) open data portal into a warehouse: every dataset with its license, tags and organization, the files (resources) of each dataset, and the portal's organizations and groups. Many public portals run CKAN, such as catalog.data.gov, data.europa.eu's national portals and data.gov.uk.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CKAN's API documentation, in the shape it documents. This source has **not been run against a real CKAN account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ckan-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CKAN**, and fill in the form.

## Signing in

Nothing for public portals. An **API token** is optional: make one on your user page on the portal (CKAN 2.10 and later) to read private datasets of the organizations you belong to.

**Test source** asks the portal's status, so a wrong address shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Portal address | required | The portal's address, such as https://catalog.data.gov or https://demo.ckan.org. |
| API token | none | Kept in Studio's keystore. Optional. A token from your user page on the portal, to read private datasets of your organizations. |
| Start date | none | Optional. The first day of dataset changes to read. Empty reads every dataset. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `datasets` | `id` | `metadata_modified` | One row per dataset: name, title, notes, state, license, author, organization, tags, groups and extras, created and changed times |
| `resources` | `id` | `dataset_modified` | One row per file of a dataset: its dataset, name, format, address, size and times, and when its dataset last changed |
| `organizations` | `id` |  | One row per organization: name, title, state and how many datasets it has |
| `groups` | `id` |  | One row per group: name, title, state and how many datasets it has |

Datasets and files are read with package_search, oldest change first, from the saved change time; the last dataset of a sync is read again on the next one. Deleted datasets stay in the warehouse. CKAN gives its times without a time zone; they are UTC and kept as UTC. Only the catalog is read, not the files themselves.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
