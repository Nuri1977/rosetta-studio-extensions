# Inlet source: OPNsense

Reads the firewall aliases and rules, DHCP leases, ARP table, gateway status and DNS host overrides of an [OPNsense](https://opnsense.org) firewall into a warehouse, through its REST API (`/api`). The firewall is yours, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OPNsense's API documentation, in the shape it documents. This source has **not been run against a real OPNsense account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-opnsense-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OPNsense**, and fill in the form.

## Signing in

**Firewall address**: the address of the web interface, such as `https://fw.example.com`. Studio must be able to reach it and trust its certificate.

**API key** and **API secret**: under **System → Access → Users**, edit a user (best a user just for this) and press **+** under **API keys**; the browser downloads a file with the key and secret. Studio sends them with basic authentication. Give that user only the privileges it needs: Firewall: Alias: Edit, Firewall: Rules: API, Services: DHCP: Leases, Diagnostics: ARP Table, System: Gateways and Services: Unbound DNS: Edit Host and Domain Override (the names vary a little between versions).

**Test source** counts the firewall aliases. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Firewall address | required | The address of the OPNsense web interface, such as https://fw.example.com. |
| API key | required | The key from an API key file, made under System, Access, Users, then a user's API keys. |
| API secret | required | Kept in Studio's keystore. The secret from the same key file. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `firewall_aliases` | `uuid` |  | Firewall aliases and their content |
| `firewall_rules` | `uuid` |  | Firewall rules made in the new rules screen (Firewall → Automation) |
| `dhcp_leases` | `address` |  | DHCPv4 leases from the ISC DHCP server |
| `arp_table` | `ip`, `mac` |  | The ARP table |
| `gateways` | `name` |  | Gateway status, loss and delay |
| `dns_host_overrides` | `uuid` |  | Unbound DNS host overrides |

Search endpoints are asked by POST with `current` and `rowCount`, 500 rows at a time. OPNsense answers most values as text (`enabled` is `"1"` or `"0"`), and they are kept as text. It has no changed-since filter, so each stream is read whole on each sync. The endpoints use the snake_case names of the current API reference; an old firewall that only knows the camelCase names will not answer them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
