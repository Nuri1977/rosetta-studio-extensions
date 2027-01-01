# Contributing an extension

1. Fork the repository and add your extension under `extensions/<name>/`, with a `package.json` manifest (see Studio's [extension guide](https://github.com/rosettadb/dbt-studio/blob/dev/docs/extensions/GUIDE.md)) and a `README.md` that says what it adds and what the user must install.
2. Set its category in `package.json` and add an entry for it to `registry.json` with the same `category` and `tier: "community"`. Only the core team sets `official`. The category is `database` for a database connection in `extensions/`, `ingestion` for an Inlet source in `inlet/` and `ai-connector` for an AI connector in `ai-connectors/` (see [ai-connectors/README.md](ai-connectors/README.md)).
   An AI connector gets no hand-written entry either: put its table text in `ai-connectors/<folder>/listing.json` and touch nothing outside its folder and its zip. The Lists workflow builds its registry entry and its table rows after merge.
   An Inlet source is the exception: it gets no hand-written entry. Put its table text in `inlet/<folder>/listing.json` (with `"registry": { "tier": "community" }`), and leave the Inlet entries of `registry.json` and the Inlet tables in `README.md`, `inlet/README.md` and `TESTING.md` alone. After merge, the Lists workflow builds them from each Inlet folder on `main`, so pull requests that add sources don't clash in those files. `npm run new:inlet-source` writes a starting `listing.json`.
3. Run `npm run pack -- <name>` to build its `.zip` into `dist/`, and `npm run validate`.
4. Open a pull request. The core team reviews the code, since an extension runs with Studio's full access, and merges it.

To release a new version, raise `version` in both `package.json` and `registry.json` (for an Inlet extension, only `package.json`), pack again, and say what changed in the extension's `CHANGELOG.md`.

## Rules for a listed extension

- One folder per extension; no files outside it apart from its `registry.json` entry and its `dist/` zip. An Inlet extension has no files outside it apart from its `dist/` zip.
- `publisher.name` is unique across the registry; for a database connection the connection `type` must be unique too.
- No bundled secrets, no network calls apart from what the extension is for, no telemetry.
- Native binaries are not bundled: tell the user what to install, as the Db2 extension does.
- Tests where the extension has logic of its own (`npm test` in its folder).
- For an AI connector, `evidence/` holds `1-installed.png`, `2-connected.png` and `3-chat.png` instead of the screenshots below, and `EVIDENCE.md` is filled in from them.
- Screenshots in an `evidence/` folder that show it working in the desktop app: `1-connection.png`, `2-sql-editor.png`, `3-notebook.png`, and `4-dbt-debug.png` when the database has a dbt adapter. Add a row for it to [EVIDENCE.md](EVIDENCE.md). `npm run pack` leaves this folder out of the zip.

## Releases

Releases are made by [release-please](https://github.com/googleapis/release-please), so nobody bumps versions or pushes tags by hand.

1. Give every pull request a [Conventional Commits](https://www.conventionalcommits.org/) title, such as `fix: read empty columns in the Vercel source` or `feat: add a Teradata connection`. The PR title check enforces this, and a squash merge uses the title as the commit message. `fix:` and `feat:` start a new release; `docs:`, `chore:`, `test:` and the like do not. Add `!` (`feat!:`) for a breaking change.
2. After each such merge, release-please opens or updates one release PR on main. It raises `version` in the root `package.json` (the release version, separate from each extension's own version) and writes `CHANGELOG.md`.
3. Merging the release PR tags `v<version>` and publishes a GitHub **pre-release** (beta). The Release workflow then builds every extension's install zip and attaches them to that one release: one zip per database extension and AI connector, Rosetta Inlet's own zip, and all Inlet sources in one bundle, `rosetta-studio.inlet.all-sources-<version>.zip`, which keeps the release well under GitHub's limit of 1,000 files per release. If that step fails, run Actions → Release → Run workflow with the release's tag (for example `v0.0.3-beta.1`): it attaches the zips to the existing release and skips zips already there.

Release zips are named by category after the publisher: `rosetta-studio.database.<name>-<version>.zip`, `rosetta-studio.ai.<name>-<version>.zip` (the AI connectors core is `ai.core`) and `rosetta-studio.inlet.<name>-<version>.zip` (Rosetta Inlet is `inlet.core`). Only the file name changes; each extension keeps its id, and `dist/` keeps its own names.

Versions stay betas: each release adds one to the beta number (`0.0.3-beta.1`, then `0.0.3-beta.2`), and a breaking change moves to the next minor (`0.1.0-beta.1`). To build the zips without a release, run Actions → Release → Run workflow, or locally `node scripts/pack-all.mjs release-zips --bundle-inlet`.
