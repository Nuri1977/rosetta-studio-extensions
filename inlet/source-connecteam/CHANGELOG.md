# Changelog

## 0.1.0 (Dec 27 2026)

- First version: Connecteam source for Rosetta Inlet, as a config file run by the core's connector engine: users, schedulers, shifts (from the start date to some days ahead, per scheduler), time clocks, time activities (from the start date, per time clock) and jobs, all read again each sync, from the Connecteam API with an API key, paged with limit and offset. Tested on recorded responses in the API's documented shape, not on a real account yet.
