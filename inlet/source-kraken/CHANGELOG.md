# Changelog

## 0.1.0 (Dec 28 2026)

- First version: Kraken source for Rosetta Inlet, as a config file with hooks run by the core's connector engine: assets, asset pairs and tickers (full refresh), and the daily price candles of the pairs named in the settings (incremental on the candle time), from Kraken's public REST API. Tested on recorded responses in the API's documented shape, not on a real account yet.
