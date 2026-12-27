# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Maxio Advanced Billing source for Rosetta Inlet, as a config file run by the core's connector engine: customers, subscriptions and invoices (incremental on their updated time), events (incremental on their created time) and products (full refresh) from the Maxio Advanced Billing API, with the API key over HTTP Basic, paged by page number. Tested on recorded responses in the API's documented shape, not on a real account yet.
