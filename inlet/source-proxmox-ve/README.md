# Inlet source: Proxmox VE

Reads the nodes, virtual machines and containers, storage, recent tasks, pools and users of a [Proxmox VE](https://www.proxmox.com/en/proxmox-virtual-environment) cluster into a warehouse, through its API (`/api2/json`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Proxmox VE's API documentation, in the shape it documents. This source has **not been run against a real Proxmox VE account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-proxmox-ve-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Proxmox VE**, and fill in the form.

## Signing in

**Proxmox VE address**: the address you open the web interface at, with its port (usually 8006).

**API token ID** and **API token secret**: in Proxmox VE, **Datacenter** → **Permissions** → **API Tokens** → **Add**. The ID looks like `inlet@pve!reader`; the secret is shown once. Give the token (or its user, if privileges are not separated) the **PVEAuditor** role on `/`, which only reads.

The server's certificate has to be one Studio trusts; a self-signed certificate is refused.

**Test source** reads the Proxmox VE version. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Proxmox VE address | required | The address you open the Proxmox VE web interface at, such as https://pve.example.com:8006. |
| API token ID | required | In Proxmox VE, Datacenter → Permissions → API Tokens → Add: the token ID in the form user@realm!name, such as inlet@pve!reader. Give it the PVEAuditor role on /. |
| API token secret | required | Kept in Studio's keystore. The secret Proxmox VE shows once when the token is made. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `nodes` | `node` |  | Cluster nodes, with CPU, memory and disk use |
| `guests` | `id` |  | Virtual machines (`qemu`) and containers (`lxc`) on every node, with use and status |
| `storage` | `id` |  | Storage on each node |
| `tasks` | `upid` |  | Recent cluster tasks (Proxmox VE keeps a short list) |
| `pools` | `poolid` |  | Resource pools |
| `users` | `userid` |  | Users |

The API has no changed-since filter, so every stream is read whole on each sync. Use figures (CPU, memory, disk) are as of the sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
