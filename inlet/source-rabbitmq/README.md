# Inlet source: RabbitMQ

Reads the overview, nodes, virtual hosts, queues, exchanges, connections and users of a [RabbitMQ](https://www.rabbitmq.com/) broker into a warehouse, through the management plugin's HTTP API (`/api`). It reads counts and settings, never messages.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from RabbitMQ's API documentation, in the shape it documents. This source has **not been run against a real RabbitMQ account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rabbitmq-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → RabbitMQ**, and fill in the form.

## Signing in

**Management address**: the address of the management plugin (port 15672, or 15671 with TLS), such as `https://rabbit.example.com:15671`. Studio must be able to reach it.

**User name** and **password**: a RabbitMQ user with the `monitoring` tag, sent as basic sign-in. The users stream needs the `administrator` tag; it never reads password hashes.

**Test source** names the signed-in user. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Management address | required | The address of the management plugin, such as https://rabbit.example.com:15671 or http://localhost:15672. |
| User name | required | A RabbitMQ user with the monitoring tag (administrator also lists users). |
| Password | required | Kept in Studio's keystore. That user's password. |
| Virtual host | none | Read queues, exchanges and connections of this virtual host only, such as /. Leave empty for all. |
| Read users | `false` | Reads the users too. It needs the administrator tag. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `overview` | `cluster_name` |  | One row: versions and totals when the sync ran |
| `nodes` | `name` |  | One row per cluster node, with memory, disk and alarms |
| `vhosts` | `name` |  | Virtual hosts and their message counts |
| `queues` | `vhost`, `name` |  | Every queue, 100 at a time, with message and consumer counts |
| `exchanges` | `vhost`, `name` |  | Every exchange, 100 at a time |
| `connections` | `name` |  | Open client connections |
| `users` | `name` |  | Users and their tags (only with Read users on) |

Every stream is read whole on each sync; none has a cursor. With Virtual host set, queues, exchanges and connections are read for that virtual host only.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
