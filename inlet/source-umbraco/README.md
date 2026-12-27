# Inlet source: Umbraco

Reads the published content and media of an [Umbraco](https://umbraco.com/) site into a warehouse, through Umbraco's Content Delivery API (Umbraco 12 and later).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Umbraco's API documentation, in the shape it documents. This source has **not been run against a real Umbraco account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-umbraco-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Umbraco**, and fill in the form.

## Signing in

**Site address**: the address of the site, such as `https://www.example.com`. The Content Delivery API must be switched on (`Umbraco:CMS:DeliveryApi:Enabled` in the site settings), and the Media Delivery API for media.

**API key**: the `DeliveryApi:ApiKey` of the site settings, sent as the `Api-Key` header. It is needed when `PublicAccess` is off; leave it empty for a public Delivery API.

**API version**: `v2` for Umbraco 14 and later, `v1` for 12 and 13. **Language** picks the culture of multilingual content. **Media folder** is the folder whose items are read, such as `/images/`.

**Test source** asks for one content item. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site address | required | The address of your Umbraco site, such as https://www.example.com. The Content Delivery API must be switched on. |
| API key | none | Kept in Studio's keystore. The Delivery API key from the site settings (DeliveryApi:ApiKey). Needed when public access is off, and to read media then too; leave empty for a public Delivery API. |
| API version | `v2` | v2 for Umbraco 14 and later, v1 for Umbraco 12 and 13. |
| Language | none | An ISO code such as en-US, to read that culture of multilingual content. Leave empty for the default. |
| Media folder | `/` | The media folder whose items to read, such as /images/. The Media Delivery API must be switched on too. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `content` | `id` |  | Published content items, with their properties (as JSON) and route |
| `media` | `id` |  | Media items in the chosen folder, with their properties, size and crops |

Both streams are read whole each sync, 100 items a page. The Delivery API shows published content only. Media is read from one folder (its direct children), since the Media Delivery API has no query for all media.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
