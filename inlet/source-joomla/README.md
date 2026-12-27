# Inlet source: Joomla

Reads the articles, categories, tags, contacts and users of a [Joomla](https://www.joomla.org/) 4 or 5 site into a warehouse, through Joomla's Web Services API (`/api/index.php/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Joomla's API documentation, in the shape it documents. This source has **not been run against a real Joomla account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-joomla-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Joomla**, and fill in the form.

## Signing in

**Site address**: the address of the site, such as `https://www.example.com`.

**API token**: a Super User's token, shown under **Users → Manage →** the user **→ Joomla API Token** once the **API Authentication - Token** and **User - Joomla API Token** plugins are on. It is sent in the `X-Joomla-Token` header. The **Web Services** plugins of the parts read (Content, Categories, Tags, Contacts, Users) must be on too.

**Test source** reads one article. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site address | required | The address of your Joomla 4 or 5 site, such as https://www.example.com. |
| API token | required | Kept in Studio's keystore. A Super User's API token, from Users → Manage → the user → Joomla API Token (the API Authentication - Token plugin must be on). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `articles` | `id` |  | Articles, with their category and author |
| `categories` | `id` |  | Article categories |
| `tags` | `id` |  | Tags |
| `contacts` | `id` |  | Contacts (com_contact) |
| `users` | `id` |  | User accounts and the names of their groups |

The Web Services API has no filter on change time, so every stream is read whole each sync, 100 records a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
