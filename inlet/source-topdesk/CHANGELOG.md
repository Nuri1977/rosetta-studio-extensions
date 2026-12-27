# Changelog

## 0.1.0 (Dec 27 2026)

- First version: TOPdesk source for Rosetta Inlet, as a config file run by the core's connector engine: incidents (incremental on their changed time, through a FIQL query) and persons, operators and branches (full refresh) from the TOPdesk REST API, with an operator login name and application password over HTTP Basic, paged by offset. Tested on recorded responses in the API's documented shape, not on a real account yet.
