# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Argo Workflows source for Rosetta Inlet, as a config file run by the core's connector engine: workflows, workflow templates, cron workflows and (optionally) archived workflows of one namespace from the Argo Server's REST API, with a bearer token, paged with listOptions.limit and the continue token. Tested on recorded responses in the API's documented shape, not on a real account yet.
