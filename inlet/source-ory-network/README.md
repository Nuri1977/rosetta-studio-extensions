# Inlet source: Ory Network

Reads the identities, sessions and OAuth2 clients of an [Ory Network](https://www.ory.sh/) project into a warehouse, through the project's admin REST APIs (Ory Identities and Ory OAuth2).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Ory's API documentation, in the shape it documents. This source has **not been run against a real Ory account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ory-network-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Ory Network**, and fill in the form.

## Signing in

**Project URL**: the project's API endpoint, such as `https://<slug>.projects.oryapis.com` (Ory Console → Project settings), or its custom domain.

**Project API key**: Ory Console → Project settings → API keys (`ory_pat_…`). The key can change the project too; this source only reads.

**Test source** lists one identity. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Project URL | required | The API endpoint of the project, such as https://affectionate-tesla-abc123.projects.oryapis.com (Ory Console → Project settings), or its custom domain. |
| Project API key | required | Kept in Studio's keystore. An Ory project API key (ory_pat_…): Ory Console → Project settings → API keys. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `identities` | `id` |  | Identities, with their traits, addresses and state (admin metadata and credentials are not read) |
| `sessions` | `id` |  | Sessions, with their identity, assurance level and devices |
| `oauth2_clients` | `client_id` |  | OAuth2 clients, with their grant types and redirect addresses (secrets are not read) |

Every stream is read whole on each sync, page by page with the `Link` header, so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
