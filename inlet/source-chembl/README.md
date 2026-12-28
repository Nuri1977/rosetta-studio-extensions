# Inlet source: ChEMBL

Reads public drug discovery data from [ChEMBL](https://www.ebi.ac.uk/chembl/), EMBL-EBI's database of bioactive molecules, into a warehouse: the drug targets you name, every bioactivity measurement against them (molecule, type, value, units, pChEMBL), their assays, the drug mechanisms that act on them, and every approved drug with its main properties.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from EMBL-EBI's API documentation, in the shape it documents. This source has **not been run against a real EMBL-EBI account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-chembl-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ChEMBL**, and fill in the form.

## Signing in

Nothing: the ChEMBL web services are public and need no key.

**Test source** reads the release ChEMBL serves; the target ids are checked for their form (CHEMBL and digits) before any request.

## Settings

| Field | Default | Notes |
|---|---|---|
| Targets | required | ChEMBL target ids separated by commas, such as CHEMBL203 (the EGFR protein). Find them on the target pages at ebi.ac.uk/chembl. |
| Approved drugs | `true` | Also read every molecule that reached phase 4 (approved), a few thousand rows. |
| Page size | `1000` | Records per request, at most 1000. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `targets` | `target_chembl_id` |  | One row per target in the settings: name, type, organism, taxonomy id, and its components and cross references as JSON |
| `activities` | `activity_id` |  | One row per bioactivity measurement against the targets: molecule, assay, document and year, standard type, relation, value and units, pChEMBL value, comments, duplicate flag and SMILES |
| `assays` | `assay_chembl_id` |  | One row per assay against the targets: type, description, organism, confidence score and BAO format |
| `mechanisms` | `mec_id` |  | One row per drug mechanism on the targets: molecule, mechanism of action, action type, phase, and whether the interaction is direct |
| `approved_drugs` | `molecule_chembl_id` |  | One row per molecule that reached phase 4: name, type, first approval year, routes, flags, molecular weight, AlogP, SMILES and InChI key |

ChEMBL is updated in releases a few times a year, so every stream is a full refresh. A well-studied target can have tens of thousands of activities; they are read 1000 at a time. ChEMBL gives many numbers as text, and they are kept as numbers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
