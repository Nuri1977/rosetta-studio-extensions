# Inlet source: PhotoPrism

Reads the photo records, albums, folders, labels and people of a [PhotoPrism](https://www.photoprism.app) library into a warehouse, through its REST API (`/api/v1`). It reads what PhotoPrism knows about each photo (when and where it was taken, camera, place, size), not the image files. PhotoPrism runs on your own server, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from PhotoPrism's API documentation, in the shape it documents. This source has **not been run against a real PhotoPrism account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-photoprism-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → PhotoPrism**, and fill in the form.

## Signing in

**PhotoPrism address**: your library's address, such as `https://photos.example.com`. Studio must be able to reach it.

**App password**: under **Settings → Account → Apps and Devices**, add an app password with access to everything (or at least photos, albums, labels and people) and paste it; it is sent as a Bearer token. On an instance with authentication turned off (public mode) any text works.

**Test source** reads one photo. The app password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| PhotoPrism address | required | The address of your PhotoPrism, such as https://photos.example.com. |
| App password | required | Kept in Studio's keystore. An app password or access token, made under Settings, Account, Apps and Devices, with access to everything or to photos, albums, labels and people. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `photos` | `uid` |  | Every photo in the library (not archived or in review), one row per photo |
| `albums` | `uid` |  | Albums you made |
| `folders` | `uid` |  | Folders from the originals folder, as PhotoPrism lists them |
| `labels` | `uid` |  | Every label, including those with few photos |
| `people` | `uid` |  | People recognised by face |

PhotoPrism pages with `count` and `offset`, 500 at a time. It has no changed-since filter, so each stream is read whole on each sync. Times are as PhotoPrism keeps them: `taken_at` in UTC and `taken_at_local` as the local time it was taken, kept as text.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
