# Rosetta Studio pipeline extensions

Pipeline extensions add new step types to Rosetta Studio's pipeline designer. Their steps run on the local runner, beside the runner's own steps (git clone, dbt, Rosetta CLI, Kinetica, S3, shell, Terraform, PySpark). They are the fourth family in this repo, beside database connections (extensions/), AI connectors (ai-connectors/) and Inlet (inlet/), and share no code with them.

## How it works

1. A pipeline extension ships `plugins.json` (its steps, in the runner's own format) and the scripts that run them.
2. Studio builds a merged runner home: the runner's plugins plus the steps of every installed, enabled pipeline extension. For each step it writes a small wrapper into `plugins/` that runs the step's entry with Studio's own Node (`STUDIO_NODE`, Electron run as Node), with `STUDIO_NODE_PATH` set to the packages Studio ships.
3. The palette reads the merged `plugins.json`; the runner gets the merged folder as `RUNNER_HOME` and runs the steps unchanged. Each form field reaches the script as an upper-cased environment variable (`sql_file` arrives as `SQL_FILE`); the working folder is the project folder.
4. A step that needs something only Studio has (Inlet, with its connectors and keys) calls the pipeline step bridge: for each local run Studio opens it on 127.0.0.1 with a one-time token (`STUDIO_BRIDGE_URL`, `STUDIO_BRIDGE_TOKEN`). `POST /v1/actions/<extension id>/<action>` runs an action from that extension's `pipelineActions` export and answers NDJSON log lines, then one result line.
5. Extension steps are marked `localOnly`. Studio warns before a pipeline that uses one is run on Rosetta Cloud.

## A pipeline extension's folder

```
pipelines/<name>/
  package.json     category "pipeline", "pipelinePlugins": "plugins.json", "main": "main.js"
  plugins.json     the steps
  main.js          activate() with nothing to do (Studio needs a main or renderer entry)
  steps/<step>/run.js
  lib/             this extension's own helpers (no code shared with other extensions)
  example/         a sample project (stays in the repo, not in the zip)
  tests/           node --test
  listing.json     README and TESTING text
  README.md, CHANGELOG.md
```

A step in `plugins.json` has the runner's fields (`name`, `label`, `description`, `category`, `icon`, `color`, `addable`, `widgets`, `rules`, `requires`) with `entry` (a file in the extension) in place of `script`. Every step name is `<prefix>.<step>@v<n>`, one prefix per extension (for example `duckdb.sql@v1`). A breaking form change ships as `@v2` beside `@v1`.

A step script exits 0 on success and non-zero with a clear last log line on failure.

## Pipeline extensions

| Extension | Folder | Steps |
| --- | --- | --- |
| [Pipeline: DuckDB SQL](sql-duckdb) | `pipelines/sql-duckdb` | `duckdb.sql@v1`, `duckdb.check@v1` |
| [Pipeline: Inlet sync](inlet-sync) | `pipelines/inlet-sync` | `inlet.sync@v1` |

## Running a pipeline locally

`node scripts/pipelines.mjs run --runner <rosetta-runner> --plugins <runner plugins-home> --workspace <project folder> [--pipeline pipeline.yml] [--node-path <folder>] pipelines/<name>` builds the merged runner home the way Studio does and runs the real runner on the project. The Pipelines workflow does this in CI with the runner from the latest Rosetta Studio release.
