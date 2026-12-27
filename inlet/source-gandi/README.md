# Inlet source: Gandi

Reads the domains, organizations, LiveDNS zones and DNS records of a [Gandi](https://www.gandi.net) account into a warehouse, through its v5 REST API (`api.gandi.net/v5`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Gandi's API documentation, in the shape it documents. This source has **not been run against a real Gandi account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gandi-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Gandi**, and fill in the form.

## Signing in

**Personal access token**: in Gandi, **User settings → Authentication options → Personal Access Tokens**, create a token with read rights on domains and LiveDNS.

**Organization ID** (optional): read only what one organization owns, by its sharing ID.

**Test source** reads the signed-in user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. In Gandi, User settings → Authentication options → Personal Access Tokens → Create a token (read rights on domains and LiveDNS are enough). |
| Organization ID | none | Optional: read only what this organization owns (its sharing ID). Leave empty for everything the token can see. |
| Read DNS records | `true` | Also read the records of each LiveDNS zone (one request per zone). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `domains` | `id` |  | Registered domains, with status, auto-renew and expiry |
| `organizations` | `id` |  | Organizations the user belongs to |
| `livedns_domains` | `fqdn` |  | Zones hosted on LiveDNS |
| `dns_records` | `fqdn`, `rrset_name`, `rrset_type` |  | DNS records of each LiveDNS zone, one row per name and type |

Lists page with page and per_page (100). The API has no changed-since filter, so every stream is a full refresh. Contact details, auth codes and mailboxes are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
