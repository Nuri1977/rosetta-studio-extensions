# AI connectors app test

`ai-connectors.spec.ts` runs the AI connectors core in the Rosetta Studio desktop app with Studio's own Playwright fixtures. It is not part of Studio: it is copied into a checkout of `rosettadb/dbt-studio` and run there.

```bash
git clone --depth 1 -b dev https://github.com/rosettadb/dbt-studio studio && cd studio
npm ci && npm run prestart && npm run build:renderer
npx cross-env NODE_ENV=development TS_NODE_TRANSPILE_ONLY=true webpack --config ./.erb/configs/webpack.config.preload.dev.ts --no-watch
mkdir -p .erb/renderer && cp -R release/app/dist/renderer/* .erb/renderer/
mkdir -p e2e/tests/ai-connectors && cp ../rosetta-studio-extensions/ai-connectors/e2e/*.ts e2e/tests/ai-connectors/
AI_CONNECTORS_REPO=../rosetta-studio-extensions npx playwright test e2e/tests/ai-connectors --trace off
```

On Linux without a desktop, run the last line under `dbus-run-session` with an unlocked `gnome-keyring-daemon` and `xvfb-run`, as the workflow does.

What it checks, with a screenshot each (in `AI_CONNECTORS_EVIDENCE_DIR`, default `test-results/ai-connectors`):

1. Settings → Extensions lists the core.
2. The AI connectors page opens.
