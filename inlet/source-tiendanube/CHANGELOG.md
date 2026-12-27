# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Tiendanube (Nuvemshop) source for Rosetta Inlet, as a config file run by the core's connector engine: products, orders and customers (incremental on updated_at) and categories and coupons (full refresh), from the Tiendanube API with an app's access token, paged with the Link header. Tested on recorded responses in the API's documented shape, not on a real account yet.
