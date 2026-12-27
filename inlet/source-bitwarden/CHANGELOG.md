# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Bitwarden source for Rosetta Inlet, as a config file run by the core's connector engine: members, groups, collections and policies (full refresh) and event logs (incremental on their date, paged with the continuation token) from the Bitwarden Public API, with the organization API key (client credentials). Tested on recorded responses in the API's documented shape, not on a real account yet.
