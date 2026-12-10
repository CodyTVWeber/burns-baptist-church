# Automation facts

Current. Target: `docs/automation.md` in https://github.com/CodyTVWeber/burns-baptist-church (public). Rules: `CodyTVWeber/Public-AI` `shared/automations.md` and each job's `references/cursor-automation.md`.

## All jobs

- Follow repo `AGENTS.md` and `docs/rules/` (`stack.md`, `content.md`, `images.md`, `git-workflow.md`).
- Time zone: America/Chicago.
- Public repo: privacy section applies.
- Production: none. Static site, HTML/CSS/JS only, no npm, no bundler.

## deps

- Not scheduled. No package manifest.

## clean-code

- Cadence: monthly 1st 06:00 CST (`0 12 1 * *` UTC). Automation: Burns Baptist Monthly Clean Code.
- Mode: `report` (findings only, draft PR `clean/findings`, file `docs/clean-code-findings.md`, never merged).
- Areas: whole tree (single-area scan). Top-level folders: `.claude/`, `css/`, `js/`, `img/`, `docs/`, `scripts/`.
- Clean-code script (check 8): `git ls-files -z '*.js' '*.mjs' '*.sh' | xargs -0 -r bash scripts/clean-code/code-quality-check.sh --all-lines`; report-mode findings only.
- Doc lint: `bash scripts/clean-code/lint-docs.sh origin/main`. Size gate: `bash scripts/clean-code/pre-push-gate.sh origin/main`.
- JS syntax: `node --check js/site.js` (`docs/rules/stack.md`).
- Copies list: none.
- Protected paths: shared list only. Frozen: `docs/plans/` dated plans.
- Open PRs titled `dry:` or `cleanup:`: the clean-code job finishes them first (clean-code job file).

## speed

- Not scheduled.

## sweep

- Not scheduled.

## fix-from-logs

- Not scheduled.
