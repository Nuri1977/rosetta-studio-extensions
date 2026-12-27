# Inlet source: Joplin

Reads the notes, notebooks (folders), tags, note tags and attachment details (resources) of a [Joplin](https://joplinapp.org) desktop app into a warehouse, through the Data API that its Web Clipper service runs on the same computer. The attachment files themselves are not read.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Joplin's API documentation, in the shape it documents. This source has **not been run against a real Joplin account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-joplin-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Joplin**, and fill in the form.

## Signing in

**Data API address**: switch on the Web Clipper service in Joplin (**Tools** → **Options** → **Web Clipper** → **Enable Web Clipper Service**). It listens on `http://127.0.0.1:41184` on that computer, so Studio must run there too, or reach it through a tunnel you set up.

**Authorization token**: on the same screen, under **Advanced options**. It is sent as the `token` query parameter and kept in Studio's keystore.

**Test source** reads one notebook.

## Settings

| Field | Default | Notes |
|---|---|---|
| Data API address | `http://127.0.0.1:41184` | The address of the Joplin Web Clipper service, http://127.0.0.1:41184 unless you changed it. |
| Authorization token | required | Kept in Studio's keystore. The token from Tools → Options → Web Clipper → Advanced options in Joplin. |
| Include note text | `true` | Read the Markdown text of each note into the body column. Switch off to read only titles and dates. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `notes` | `id` |  | Every note and to-do, with its text unless Include note text is off |
| `folders` | `id` |  | Every notebook |
| `tags` | `id` |  | Every tag |
| `note_tags` | `tag_id`, `note_id` |  | Which notes carry each tag |
| `resources` | `id` |  | Details of each attachment, not the file |

Joplin's Data API has no change filter, so every stream is read whole on each sync; `note_tags` asks once per tag. Joplin must be running while Studio syncs.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
