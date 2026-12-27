# Changelog

## 0.1.0 (Dec 27 2026)

- First version: SHOPLINE source for Rosetta Inlet, as a config file run by the core's connector engine: orders and customers (incremental on updated_at) and products (full refresh), from the SHOPLINE REST Admin API with a private app's access token, paged with page_info links. Tested on recorded responses in the API's documented shape, not on a real account yet.
