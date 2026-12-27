# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Drupal source for Rosetta Inlet, as a config file run by the core's connector engine: nodes of the chosen content types (incremental on their changed time), taxonomy terms of the chosen vocabularies, users and files (full refresh) from the core JSON:API module, with HTTP Basic sign-in, paged with the next links. Tested on recorded responses in the API's documented shape, not on a real account yet.
