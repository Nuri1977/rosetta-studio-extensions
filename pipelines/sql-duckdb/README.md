# Pipeline: DuckDB SQL

A Rosetta Studio pipeline extension. It adds two steps to the pipeline designer, under SQL and Data quality:

| Step | What it does |
| --- | --- |
| `duckdb.sql@v1` DuckDB SQL | Runs SQL (a .sql file or SQL typed in the form) on a DuckDB file, MotherDuck or `:memory:`, statement by statement. Can save the last query's result to a .csv, .parquet or .json file. |
| `duckdb.check@v1` DuckDB check | Checks data and fails the step, or only warns: at least N rows, no nulls, unique values, only accepted values, newest row is recent, or a query that must return no rows. |

The steps run on the local runner only (Studio marks them Local only and warns before a Rosetta Cloud run). They use the DuckDB engine that ships inside Rosetta Studio, so the extension carries no native binary and needs no other extension.

## In a pipeline

```yaml
name: duckdb-sample
jobs:
  - name: warehouse
    steps:
      - name: load orders
        plugin: duckdb.sql@v1
        database: warehouse.duckdb
        sql_file: sql/load.sql
      - name: orders are unique
        plugin: duckdb.check@v1
        database: warehouse.duckdb
        check: unique
        table: orders
        column: order_id
      - name: export revenue
        plugin: duckdb.sql@v1
        database: warehouse.duckdb
        sql: SELECT * FROM revenue_by_customer
        output: out/revenue_by_customer.parquet
```

Paths are relative to the project folder. For MotherDuck, set `database` to `md:<name>` and put the token in the environment variable named in the form (`MOTHERDUCK_TOKEN` by default).

The full sample project is in [example/](example): run it with the real local runner as the Pipelines workflow does:

```
node scripts/pipelines.mjs run --runner <rosetta-runner> --plugins <runner plugins-home> \
  --workspace pipelines/sql-duckdb/example --node-path <folder holding @duckdb/node-api> pipelines/sql-duckdb
```

## Needs

Rosetta Studio with pipeline extension support (the Pipelines change that merges extension steps into the runner home and passes `STUDIO_NODE` and `STUDIO_NODE_PATH`).

## Tests

`npm test` in this folder. The step tests run when the DuckDB engine can be found (`STUDIO_NODE_PATH` or an installed `@duckdb/node-api`) and are skipped otherwise.
