# Inlet source: Semaphore CI

Reads the projects of a [Semaphore](https://semaphoreci.com) CI organization, the workflows and pipelines run in each, and the organization's notification rules into a warehouse, through Semaphore's public API (`https://<organization>.semaphoreci.com/api/v1alpha`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Semaphore's API documentation, in the shape it documents. This source has **not been run against a real Semaphore account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-semaphore-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Semaphore CI**, and fill in the form.

## Signing in

1. **Organization**: the first part of your organization address, `acme` for `acme.semaphoreci.com`.
2. **API token**: in Semaphore, open your profile, **Profile Settings → API Token**. It is sent as `Authorization: Token …` and reads what your user can see.

**Test source** reads the first page of the organization's projects. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Organization | required | The first part of your organization address: acme for acme.semaphoreci.com. |
| API token | required | Kept in Studio's keystore. In Semaphore, your profile → Profile Settings → API Token → Regenerate API Token. It reads what your user can see in the organization. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Projects of the organization, with their repository |
| `workflows` | `wf_id` |  | Workflows of each project, with branch, commit and who started them |
| `pipelines` | `ppl_id` |  | Pipelines of each project, with state, result and the time of each step |
| `notifications` | `id` |  | Notification rules of the organization |

Lists page by the `Link` header. The API has no filter for what changed that this source uses, so every stream is read whole on each sync. Times the API sends as seconds and nanoseconds are written as times.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
