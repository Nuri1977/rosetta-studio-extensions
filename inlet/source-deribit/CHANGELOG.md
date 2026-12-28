# Changelog

## 0.1.0 (Dec 28 2026)

- First version: Deribit source for Rosetta Inlet, as a config file with a hook run by the core's connector engine: currencies, and the instruments and book summaries of the currencies and kind in the settings (full refresh), and the daily candles of chosen instruments (incremental on the candle's time), from Deribit's public API v2. Tested on recorded responses in the API's documented shape, not on a real account yet.
