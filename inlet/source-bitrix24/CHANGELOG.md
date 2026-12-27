# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Bitrix24 source for Rosetta Inlet, as a config file run by the core's connector engine: deals, leads, contacts, companies, activities and tasks (incremental on when they changed) and users (full refresh), from the REST API through an inbound webhook, paged with start. Tested on recorded responses in the API's documented shape, not on a real account yet.
