# Changelog

## 0.1.0 (Dec 28 2026)

- First version: Zettle source for Rosetta Inlet, as a config file run by the core's connector engine: purchases (incremental, following lastPurchaseHash), account transactions (incremental in 30-day windows, with limit and offset), products and product categories (full refresh), from the Zettle Purchase, Product Library and Finance APIs with a self-generated API key. Tested on recorded responses in the API's documented shape, not on a real account yet.
