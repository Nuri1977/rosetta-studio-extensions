# Changelog

## 0.1.0 (Dec 28 2026)

- First version: Blockstream Esplora source for Rosetta Inlet, as a config file run by the core's connector engine: Bitcoin blocks from a start date (incremental on the block time, paged back 10 blocks at a time), and the balances and confirmed transactions of chosen addresses (incremental on the block time, paged 25 at a time). Tested on recorded responses in the API's documented shape, not on a real account yet.
