# Inlet source: mailcow

Reads the domains, mailboxes (with their quota use and last logins), aliases, resources, domain admins and relay hosts of a [mailcow](https://mailcow.email) mail server into a warehouse, through its REST API (`/api/v1`). mailcow runs on your own server, so the address is yours to give. No mail is read.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from mailcow's API documentation, in the shape it documents. This source has **not been run against a real mailcow account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mailcow-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → mailcow**, and fill in the form.

## Signing in

**mailcow address**: the address of your mailcow server, such as `https://mail.example.com`.

**API key**: in mailcow as admin, **System** → **Configuration** → **Access** → **API**. Use the **read-only** key, switch it on, and add the address Studio connects from to the allowed addresses. It is sent in the `X-API-Key` header and kept in Studio's keystore.

**Test source** asks mailcow for its version.

## Settings

| Field | Default | Notes |
|---|---|---|
| mailcow address | required | The address of your mailcow server, such as https://mail.example.com. |
| API key | required | Kept in Studio's keystore. A read-only API key from System → Configuration → Access → API (allow this computer's address there). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `domains` | `domain_name` |  | Mail domains, with their limits and use |
| `mailboxes` | `username` |  | Mailboxes, with quota use, message counts and last logins |
| `aliases` | `id` |  | Aliases and where they forward |
| `resources` | `name` |  | Rooms and equipment that can be booked |
| `domain_admins` | `username` |  | Domain administrators and their domains |
| `relayhosts` | `id` |  | Sender-dependent relay hosts (no passwords) |

mailcow's API has no paging or change filter, so every stream is read whole on each sync. Created and modified times are kept as mailcow writes them, as text in the server's time zone.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
