# Inlet source: Tolgee

Reads the projects, and each project's languages, keys, translations and tags, from [Tolgee](https://tolgee.io/), the open-source localization platform, in Tolgee Cloud or on a self-hosted server, into a warehouse, through the Tolgee REST API v2. Each key's translations land as one JSON column, keyed by language tag, with text and state.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tolgee's API documentation, in the shape it documents. This source has **not been run against a real Tolgee account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tolgee-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tolgee**, and fill in the form.

## Signing in

**Tolgee address**: `https://app.tolgee.io` for Tolgee Cloud, or your server's address.

**Personal access token**: a `tgpat_…` token from your user settings → **Personal Access Tokens**, sent as the `X-API-Key` header. It reads every project your user can see. A project API key (`tgpak_…`) reads only its own project and is not supported.

**Test source** reads your user name. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Tolgee address | `https://app.tolgee.io` | https://app.tolgee.io for Tolgee Cloud, or the address of your own Tolgee server. |
| Personal access token | required | Kept in Studio's keystore. A personal access token (tgpat_…) from your Tolgee user settings → Personal Access Tokens. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Projects your user can see, with their base language |
| `languages` | `id` |  | Languages of each project |
| `keys` | `id` |  | Localization keys of each project |
| `translations` | `project_id`, `key_id` |  | Each key with its translations in every language, as JSON |
| `tags` | `id` |  | Key tags of each project |

The Tolgee API has no change filter for these lists, so every stream reads in full each time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
