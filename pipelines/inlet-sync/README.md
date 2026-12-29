# Pipeline: Inlet sync

A Rosetta Studio pipeline extension. It adds one step to the pipeline designer, under Ingestion:

| Step | What it does |
| --- | --- |
| `inlet.sync@v1` Inlet sync | Runs one saved Rosetta Inlet connection, by name or id: its streams, sync modes and saved state, as in the Inlet screen. Prints the sync's log and fails the step when the sync does not succeed. |

```yaml
- name: sync shop orders
  plugin: inlet.sync@v1
  connection: Shop to analytics
```

## How it runs

Inlet runs inside Rosetta Studio, with its source connectors and the keys in Studio's keystore. So the step does not run a sync itself: for each local run Studio opens a pipeline step bridge on this computer (`STUDIO_BRIDGE_URL`, with a one-time `STUDIO_BRIDGE_TOKEN`), and the step asks it to run Inlet's `sync` action. The extension shares no code with Inlet; they talk only through Studio.

The step runs on the local runner only. Studio marks it Local only and warns before a Rosetta Cloud run.

## Needs

- Rosetta Inlet 0.4.0 or later, installed and enabled, with the connection saved in the Inlet screen.
- Rosetta Studio with pipeline extension support and the step bridge.

## Tests

`npm test` in this folder runs the step against a stand-in bridge. The sample in [example/](example) runs end to end with the real local runner (see the Pipelines workflow): `bridge-setup.cjs` stands in for Studio, activating Inlet's core and its DuckDB source with the same stand-in Inlet's own tests use.
