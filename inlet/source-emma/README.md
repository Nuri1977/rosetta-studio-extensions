# Inlet source: Emma

Reads the members, groups, mailings and fields of an [Emma](https://myemma.com/) account into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Emma's API documentation, in the shape it documents. This source has **not been run against a real Emma account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-emma-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Emma**, and fill in the form.

## Signing in

**Account ID, public and private API key**: in Emma, **Settings → API key**. The keys are sent as HTTP basic sign-in (public key as the user name). For an HQ account use a subaccount ID.

**Test source** reads the member fields. The private key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Account ID | required | The Emma account ID (for an HQ account, a subaccount ID): Settings → API key. |
| Public API key | required | The public key of an Emma API key pair. |
| Private API key | required | Kept in Studio's keystore. The private key of the same pair. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `members` | `member_id` |  | Every member, with their status and custom field values |
| `groups` | `member_group_id` |  | Every group, with its counts |
| `mailings` | `mailing_id` |  | Mailings of every type and status |
| `fields` | `field_id` |  | The custom member fields |

Emma writes times as `@D:` followed by the time; the prefix is dropped. The streams are read whole on each sync; pick full refresh with overwrite, or append with dedupe on the key.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
