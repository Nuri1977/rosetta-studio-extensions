# Inlet source: Open Trivia DB

Reads [Open Trivia DB](https://opentdb.com/api_config.php) into a warehouse: its categories, how many questions of each difficulty each category has, and random questions from a category and difficulty you choose, collected sync after sync.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Open Trivia DB's API documentation, in the shape it documents. This source has **not been run against a real Open Trivia DB account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-open-trivia-db-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Open Trivia DB**, and fill in the form.

## Signing in

Nothing: the API is open and needs no key. Its questions are published under CC BY-SA 4.0. The API allows one request every 5 seconds from an address; an answer that says so is waited out and asked again.

**Test source** reads the categories.

## Settings

| Field | Default | Notes |
|---|---|---|
| Questions per sync | `50` | How many random questions to add at each sync (50 at most). Questions already read are kept once. |
| Category | none | A category id, such as 9 (General Knowledge), to take questions from. The categories stream has every id. Empty takes any category. |
| Difficulty | none | Only questions of this difficulty. Empty takes any. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `categories` | `id` |  | One row per category: id and name |
| `category_counts` | `category_id` |  | One row per category: total, easy, medium and hard questions |
| `questions` | `category`, `question` | `read_at` | Random questions added at each sync: category, question, type, difficulty and answers |

questions adds the random questions of each sync and keeps a question once, by its category and text; the API has no question ids. Texts keep the HTML entities the API sends, such as &quot;.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
