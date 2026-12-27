# Inlet source: Missive

Reads a [Missive](https://missiveapp.com/) team inbox into a warehouse: conversations with their subject, message and attachment counts, assignees, labels and last activity, plus the contact books with their contacts, the organizations and the canned responses.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Missive's API documentation, in the shape it documents. This source has **not been run against a real Missive account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-missive-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Missive**, and fill in the form.

## Signing in

An **API token** sent as a bearer token, made in Missive under Preferences → API (it needs a Productive plan). It reads what its user can see.

**Test source** reads one organization.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Missive API token: Preferences → API → Create a new token (needs a Productive plan). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `id` |  | Organizations the user belongs to |
| `contact_books` | `id` |  | Contact books, and who they are shared with |
| `contacts` | `id` |  | Contacts of each contact book, with their emails, phones and addresses (infos) and group memberships; deleted ones keep deleted true |
| `conversations` | `id` |  | Conversations in the All mailbox: subject, counts, assignees, authors, shared labels and last activity |
| `responses` | `id` |  | Canned responses |

Conversations are read 50 a page, newest activity first, by asking for those older than the last one on each page (until), as Missive's API asks. Contacts are read per contact book, 200 a page. Every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
