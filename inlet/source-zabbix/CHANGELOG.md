# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Zabbix source for Rosetta Inlet, as a config file run by the core's connector engine with one hook for errors inside HTTP 200 answers: host groups, hosts, triggers, current problems, events (read from the last one on, paged by event ID), maintenance periods and users from the Zabbix JSON-RPC API. Tested on recorded responses in the API's documented shape, not on a real account yet.
