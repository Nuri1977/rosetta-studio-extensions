# AI connectors app test

`ai-connectors.spec.ts` and `ai-connectors.chat.ts` run the AI connectors in the Rosetta Studio desktop app with Studio's own Playwright fixtures. They are not part of Studio: they are copied into a checkout of `rosettadb/dbt-studio` and run there.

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

1. Settings → Extensions lists both extensions.
2. The AI connectors page: a folder added and Local files switched on (Connected).
3. Settings → AI Settings → MCP Servers lists Local files.
4. Studio's MCP client connects to it and lists its tools.
5. With `GEMINI_API_KEY` or `NVIDIA_NIM_API_KEY` set: the provider is added and switched on (the provider dialog is not screenshotted).
6. The assistant answers a question that only the connector can answer (a file name inside the demo project).

Keep `--trace off` when a key is set, so the key is not stored in a trace.
