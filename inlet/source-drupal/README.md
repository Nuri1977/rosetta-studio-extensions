# Inlet source: Drupal

Reads the content of chosen content types, taxonomy terms, users and files of a [Drupal](https://www.drupal.org/) site into a warehouse, through Drupal's core JSON:API module.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Drupal's API documentation, in the shape it documents. This source has **not been run against a real Drupal account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-drupal-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Drupal**, and fill in the form.

## Signing in

**Site address**: the address of the site, such as `https://www.example.com`. Drupal's core **JSON:API** module must be switched on (it reads by default).

**User name** and **Password**: a Drupal user that may view the content, users and files to read, sent with HTTP Basic sign-in, so Drupal's core **HTTP Basic Authentication** module must be switched on too. A user with fewer rights reads fewer records: JSON:API leaves out what the user may not see.

**Content types** and **Vocabularies**: the machine names to read (shown under **Structure → Content types** and **Structure → Taxonomy**).

**Test source** lists one user. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site address | required | The address of your Drupal site, such as https://www.example.com. The JSON:API module must be switched on. |
| User name | required | A Drupal user that may view the content, users and files to read. The HTTP Basic Authentication module must be switched on. |
| Password | required | Kept in Studio's keystore. That user's password. |
| Content types | `article,page` | Machine names of the content types to read, separated by commas, such as article,page. |
| Vocabularies | `tags` | Machine names of the taxonomy vocabularies to read, separated by commas, such as tags. |
| Start date | none | Read content changed from this date on in the first sync, such as 2026-01-01. Leave empty for all of it. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `nodes` | `id` | `changed` | Content of each chosen content type, with every field in `fields`; read from the newest changed time on |
| `taxonomy_terms` | `id` |  | Terms of each chosen vocabulary |
| `users` | `id` |  | User accounts (the e-mail address only where the user may see it) |
| `files` | `id` |  | Uploaded files |

JSON:API returns 50 records a page and follows its `next` links. Custom fields of a content type are kept whole in the `fields` column; relationships (author, tags, images) in `relationships`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
