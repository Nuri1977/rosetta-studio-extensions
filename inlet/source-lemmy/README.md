# Inlet source: Lemmy

Reads the communities, posts and comments of a [Lemmy](https://join-lemmy.org) instance into a warehouse, through Lemmy's API (`/api/v3`, Lemmy 0.19). It reads as a visitor unless you give a login token, and it only reads.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Lemmy's API documentation, in the shape it documents. This source has **not been run against a real Lemmy account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-lemmy-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Lemmy**, and fill in the form.

## Signing in

**Instance address**: the address of the Lemmy instance, such as `https://lemmy.example.com`.

**Listing**: `Local` reads what was posted on this instance; `Subscribed` reads the communities the signed-in account follows; `All` also takes in what this instance has seen from other instances, which can be very large.

**Login token**: optional. Public instances can be read without one. For `Subscribed` or a private instance, give the JWT of a login (the `jwt` cookie in a browser that is signed in, or the token that `POST /api/v3/user/login` returns); it is sent as a Bearer token. Keep in mind that it signs in as that account, so use a read-only or bot account where you can.

**Test source** reads the site details. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Instance address | required | The address of the Lemmy instance, such as https://lemmy.example.com. |
| Listing | `Local` | Local reads what was posted on this instance; Subscribed what the signed-in account follows; All also takes in other instances and can be very large. |
| Login token | none | Kept in Studio's keystore. Optional: a login token (JWT) to read as an account, for Subscribed or for a private instance. Leave empty to read as a visitor. |
| Start date | none | Posts and comments from this day on. Leave empty for everything the listing has. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `communities` | `id` |  | Communities in the listing, with subscriber and activity counts |
| `posts` | `id` | `published` | Posts, newest first, read back only to the last sync; with score and comment counts |
| `comments` | `id` | `published` | Comments, newest first, read back only to the last sync |

Posts and comments read newest first and stop at the last sync, so a later vote or edit on an older post is not read again. Communities are read whole each time. Lemmy gives at most 50 items a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
