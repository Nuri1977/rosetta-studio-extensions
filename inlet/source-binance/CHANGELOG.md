# Changelog

## 0.1.0 (Dec 28 2026)

- First version: Binance source for Rosetta Inlet, as a config file with hooks run by the core's connector engine: trading pairs and 24-hour tickers of the symbols in the settings (full refresh), and their daily price candles (incremental on the candle's open time), from Binance's public spot market data API. Tested on recorded responses in the API's documented shape, not on a real account yet.
