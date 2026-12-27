# Inlet source: Langfuse

Reads the traces, observations, sessions, scores, prompts and datasets of a [Langfuse](https://langfuse.com) project into a warehouse, through Langfuse's public API. It works with Langfuse Cloud (EU or US) and with a Langfuse server you run yourself.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Langfuse's API documentation, in the shape it documents. This source has **not been run against a real Langfuse account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-langfuse-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Langfuse**, and fill in the form.

## Signing in

**Langfuse address**: `https://cloud.langfuse.com` for the EU cloud, `https://us.cloud.langfuse.com` for the US cloud, or your own server's address.

**Public key** and **secret key**: a key pair from **Project settings → API keys**. They are sent as basic sign-in (public key as user, secret key as password), and they read one project.

**Test source** names the project. The secret key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Langfuse address | `https://cloud.langfuse.com` | https://cloud.langfuse.com (EU cloud), https://us.cloud.langfuse.com (US cloud), or the address of your own Langfuse server. |
| Public key | required | The project's public key (pk-lf-…), from Project settings → API keys. |
| Secret key | required | Kept in Studio's keystore. The secret key (sk-lf-…) made with it. |
| Start date | none | Read traces, observations, sessions and scores from this date on the first sync, such as 2026-12-01. Leave empty for everything the project keeps. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `traces` | `id` | `timestamp` | One row per trace, with its input, output, tags and cost |
| `observations` | `id` | `start_time` | Spans, generations and events, with model, usage and cost details as JSON |
| `sessions` | `id` | `created_at` | One row per session |
| `scores` | `id` | `timestamp` | Scores on traces, observations or sessions |
| `prompts` | `name` |  | One row per prompt name, with its versions and labels |
| `datasets` | `id` |  | Datasets and their descriptions |

Traces, observations, sessions and scores are read again from the newest time seen. Prompts and datasets are read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
