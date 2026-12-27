# Inlet source: Dropbox Sign

Reads the signature requests, each signer's signature status, templates and bulk send jobs of a [Dropbox Sign](https://sign.dropbox.com/) (formerly HelloSign) account into a warehouse, through the Dropbox Sign API v3. Signed files are not downloaded.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Dropbox Sign's API documentation, in the shape it documents. This source has **not been run against a real Dropbox Sign account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-dropbox-sign-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Dropbox Sign**, and fill in the form.

## Signing in

**API key**: a key from **Settings → API** in Dropbox Sign, sent with Basic sign-in as the user name.

**Account ID**: leave empty for your own requests. A team admin can enter a team member's account ID, or `all` for every request of the team.

**Test source** reads the account's email address. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from Settings → API in Dropbox Sign. |
| Account ID | none | Read the requests of this team member instead of your own, or "all" for the whole team (team admins only). Leave empty for your own. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `signature_requests` | `signature_request_id` |  | Signature requests with their state and number of signers |
| `signatures` | `signature_id` |  | One row for each signer of each request, with status and times |
| `templates` | `template_id` |  | Templates with their signer roles |
| `bulk_send_jobs` | `bulk_send_job_id` |  | Bulk send jobs and how many requests each made |

Times come from the API as Unix seconds and land as timestamps. Dropbox Sign's list endpoints have no change filter, so each stream reads in full each time; the API allows 100 calls a minute on paid plans.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
