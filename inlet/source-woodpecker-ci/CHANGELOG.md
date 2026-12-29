# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Woodpecker CI source for Rosetta Inlet, as a config file run by the core's connector engine: repositories (full refresh) and the pipelines of each active repository (incremental on when they were made), from the Woodpecker REST API with a personal token, paged with page and perPage. Tested on recorded responses in the API's documented shape, not on a real account yet.
