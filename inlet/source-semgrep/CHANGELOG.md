# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Semgrep source for Rosetta Inlet, as a config file run by the core's connector engine: deployments and projects (full refresh) and code and supply chain findings (incremental on relevant_since, through since), from the Semgrep Web API v1 with an API token, paged by page number from 0. Tested on recorded responses in the API's documented shape, not on a real account yet.
