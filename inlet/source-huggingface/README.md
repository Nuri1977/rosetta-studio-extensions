# Inlet source: Hugging Face Hub

Reads the models, datasets and Spaces of the users and organizations you pick on the [Hugging Face Hub](https://huggingface.co/), with their downloads, likes, tags, library, task, SDK and dates, into a warehouse, through the [Hub API](https://huggingface.co/docs/hub/api).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Hugging Face's API documentation, in the shape it documents. This source has **not been run against a real Hugging Face account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-huggingface-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Hugging Face Hub**, and fill in the form.

## Signing in

Public repositories need no account. List the **Users and organizations** to read, like google,mistralai. To see private or gated repositories you can open, make a read token at [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) and paste it in **Access token**.

**Test source** reads the first author's newest model.

## Settings

| Field | Default | Notes |
|---|---|---|
| Users and organizations | required | Hub user or organization names separated by commas, like google, mistralai or your own user name. Their models, datasets and Spaces are read. |
| Search words | none | Optional. Keep only repositories whose name has these words, like bert. |
| Access token | none | Kept in Studio's keystore. Optional. A read token (huggingface.co/settings/tokens) to see private and gated repositories you can open, with higher rate limits. Empty reads public repositories. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `models` | `id` |  | Each model: ID, author, last change and creation, privacy and gating, downloads, likes, library, task and tags |
| `datasets` | `id` |  | Each dataset: ID, author, dates, privacy and gating, downloads, likes, description, Papers with Code ID and tags |
| `spaces` | `id` |  | Each Space: ID, author, dates, privacy, likes, SDK, subdomain and tags |

Each stream is read whole on each sync, 100 repositories a request, following the Hub's next-page links.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
