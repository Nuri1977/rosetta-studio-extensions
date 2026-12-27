# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Rebilly source for Rosetta Inlet, as a config file run by the core's connector engine: customers, transactions and invoices (incremental on the update time, read in 30-day windows), products and plans (full refresh), from the Rebilly API with a secret API key. It only reads. Tested on recorded responses in the API's documented shape, not on a real account yet.
