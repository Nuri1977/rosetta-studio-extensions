# Changelog

## 0.1.0 (Dec 27 2026)

- First version: ntfy source for Rosetta Inlet, as a config file run by the core's connector engine with one hook for ntfy's newline-delimited JSON: the cached messages of each topic you name, polled with since so each sync reads only what is new. Tested on recorded responses in the API's documented shape, not on a real account yet.
