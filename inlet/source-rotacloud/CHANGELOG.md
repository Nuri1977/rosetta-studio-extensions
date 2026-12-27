# Changelog

## 0.1.0 (Dec 27 2026)

- First version: RotaCloud source for Rosetta Inlet, as a config file run by the core's connector engine: attendance (incremental on clock-in time), shifts and leave (a window from the start date to some days ahead, read again each sync), users, locations and roles (full refresh), from the RotaCloud API v1 with an API key, in 31-day windows paged with limit and offset. Tested on recorded responses in the API's documented shape, not on a real account yet.
