# Changelog

## 0.1.0 (Dec 28 2026)

- First version: Mempool.space source for Rosetta Inlet, as a config file run by the core's connector engine: Bitcoin blocks with their fee figures and mining pool (incremental on the block time, paging back 15 blocks at a time), and mining pool shares, recommended fees and the next difficulty adjustment (full refresh), from the mempool.space REST API or a mempool instance you host. Tested on recorded responses in the API's documented shape, not on a real account yet.
