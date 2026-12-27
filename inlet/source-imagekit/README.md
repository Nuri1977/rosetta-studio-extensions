# Inlet source: ImageKit

Reads the media library files and folders, custom metadata fields, origins and URL endpoints of an [ImageKit](https://imagekit.io) account into a warehouse, through the ImageKit API (`api.imagekit.io/v1`). It reads the details of each file, not the file itself.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ImageKit's API documentation, in the shape it documents. This source has **not been run against a real ImageKit account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-imagekit-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ImageKit**, and fill in the form.

## Signing in

**Private key**: in the ImageKit dashboard, **Developer options → API keys**, copy the private key (it starts with `private_`). ImageKit takes it as the user name of HTTP basic sign-in, with an empty password.

**Test source** lists one file. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Private key | required | Kept in Studio's keystore. In the ImageKit dashboard, Developer options → API keys → Private key (starts with private_). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `files` | `file_id` |  | Files of the media library, oldest first, with size, tags and custom metadata |
| `folders` | `folder_id` |  | Folders of the media library |
| `custom_metadata_fields` | `id` |  | Custom metadata fields, deleted ones too |
| `origins` | `id` |  | Storage origins (bucket and web folder settings, no credentials) |
| `url_endpoints` | `id` |  | URL endpoints and the origins they read from |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
