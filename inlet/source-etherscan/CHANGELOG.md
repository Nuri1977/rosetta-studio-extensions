# Changelog

## 0.1.0 (Dec 28 2026)

- First version: Etherscan source for Rosetta Inlet, as a config file run by the core's connector engine, with a little code in hooks.js: transactions, internal transactions and token transfers of one address (incremental on the block number, paging by block) and its balance, from the Etherscan API V2 with an API key and a chain ID, paced under 5 calls a second. Tested on recorded responses in the API's documented shape, not on a real account yet.
