# Inlet source: CISA KEV

Reads the [CISA Known Exploited Vulnerabilities](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) (KEV) catalog into a warehouse: every CVE that CISA knows is exploited, with the vendor and product, the action CISA asks for and its due date, whether it is known to be used in ransomware, and its weakness (CWE) ids.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CISA's API documentation, in the shape it documents. This source has **not been run against a real CISA account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-cisa-kev-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CISA KEV**, and fill in the form.

## Signing in

Nothing: the catalog is a public JSON file and needs no key.

**Test source** reads the feed, so a wrong address shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Feed address | `https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json` | The catalog's JSON feed. Change it only for a mirror of the same file. |
| Start date | none | Optional. An incremental sync keeps only vulnerabilities added on or after this day (then the saved day); a full refresh reads the whole catalog. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `vulnerabilities` | `cve_id` | `date_added` | One row per CVE in the catalog: vendor, product, name, day added, description, required action, due date, ransomware use, notes and CWE ids |
| `catalog` | `catalog_version` |  | One row per catalog version read: title, version, released and how many vulnerabilities it lists |

The feed is one file, so every sync downloads it whole (a few megabytes); the vulnerabilities stream keeps only the entries added on or after the saved day. An entry whose due date or notes CISA changes later keeps its first version unless you run a full refresh. Use the cves stream of the NVD source for scores.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
