# Inlet source: Gutendex (Project Gutenberg)

Reads the free ebooks of [Project Gutenberg](https://www.gutenberg.org/) (titles, authors, translators, subjects, bookshelves, languages, download links and counts) for the languages, topic or search words you pick, into a warehouse, through [Gutendex](https://gutendex.com/), an open JSON API over the Project Gutenberg catalog.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Gutendex's API documentation, in the shape it documents. This source has **not been run against a real Gutendex account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gutendex-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Gutendex (Project Gutenberg)**, and fill in the form.

## Signing in

Gutendex needs no account or key. Fill in **Languages**, **Topic** or **Search words** to keep a read small; with none of them every book in the catalog is read (more than 70,000, 32 a request). If you run your own Gutendex, set **Gutendex address** to it.

**Test source** counts the books that match.

## Settings

| Field | Default | Notes |
|---|---|---|
| Gutendex address | `https://gutendex.com` | The Gutendex server to read. Gutendex is open source, so point this at your own copy if you run one. |
| Languages | none | Two-letter language codes separated by commas, like en,fr. Empty reads books in every language. |
| Topic | none | Only books with this word in a subject or bookshelf, like children or detective. |
| Search words | none | Only books with these words in the title or an author name, like dickens great. |
| Copyright | none | Only books that are free of copyright in the USA (false), only those that are not (true), or both (empty). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `books` | `id` |  | One row per book: title, languages, subjects, bookshelves, copyright, authors, translators, download links (EPUB, plain text, cover) and the download count |
| `book_authors` | `book_id`, `name`, `role` |  | Each author of each book, with birth and death years |
| `book_translators` | `book_id`, `name` |  | Each translator of each book |
| `book_subjects` | `book_id`, `subject` |  | Each subject of each book |

Every stream is read whole on each sync, oldest book number first, following Gutendex's next-page links.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
