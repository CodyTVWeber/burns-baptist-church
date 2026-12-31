# Plan: Proposed GitHub Pages DNS cutover for burnsbaptistchurch.com

**Date:** 2026-12-21
**Branch:** `cursor/github-pages-dns-cutover-1f47`
**Status:** Proposed documentation only — not applied
**Align:** `docs/align/github-pages-dns-cutover/` (scratch; uncommitted)

## Context

As of 2026-12-21 the static site serves at `https://codytvweber.github.io/burns-baptist-church/`. The church domain `burnsbaptistchurch.com` still uses GoDaddy DNS on `ns45.domaincontrol.com` / `ns46.domaincontrol.com`. Apex `A` is `160.153.0.46`. `www` CNAMEs to `burnsbaptistchurch.com`. Mail uses GoDaddy SecureServer MX and SPF.

The initial site plan marked pointing `burnsbaptistchurch.com` DNS out of scope (`docs/plans/2026/08/2026-08-23_initial-site.md`). This doc records the **proposed** cutover for later apply.

## Rule still in force

`AGENTS.md` / `CLAUDE.md` red line: **No custom domain / WP DNS changes here.**

That rule still stands. This file is a proposed record only. Applying DNS, adding a repo `CNAME`, or changing GitHub Pages custom-domain settings needs **Cody’s explicit OK**. No GoDaddy login is in the vault yet; apply waits until that login is available **and** Cody OKs the change.

## Why this approach

Document the exact records and order before anyone touches GoDaddy or Pages. Agents and future runs must not treat this plan as permission to apply.

## Slices

| Name | Concept | Owned paths | Depends on |
|---|---|---|---|
| dns-doc | Dated proposed cutover plan | `docs/plans/2026/12/2026-12-21_github-pages-dns-cutover.md` | none |

## Proposed DNS records (not applied)

### Change

| Type | Name / host | Value | Notes |
|---|---|---|---|
| A | `@` | `185.199.108.153` | Replaces current `160.153.0.46` |
| A | `@` | `185.199.109.153` | |
| A | `@` | `185.199.110.153` | |
| A | `@` | `185.199.111.153` | |
| AAAA | `@` | `2606:50c0:8000::153` | Optional IPv6 |
| AAAA | `@` | `2606:50c0:8001::153` | Optional |
| AAAA | `@` | `2606:50c0:8002::153` | Optional |
| AAAA | `@` | `2606:50c0:8003::153` | Optional |
| CNAME | `www` | `codytvweber.github.io` | No repo path. Replaces CNAME to `burnsbaptistchurch.com` |
| TXT | `_github-pages-challenge-CodyTVWeber` | `<GitHub-generated value>` | Placeholder only. Do not invent a value. GitHub shows the value when the domain is added for verification |

### Keep unchanged

| Type | Name / host | Value |
|---|---|---|
| MX | `@` | `smtp.secureserver.net` (priority 0) |
| MX | `@` | `mailstore1.secureserver.net` (priority 10) |
| TXT | `@` (SPF) | `v=spf1 include:spf.em.secureserver.net ?all` |

### Registrar / nameservers

| Item | Value |
|---|---|
| Registrar | GoDaddy |
| Nameservers | `ns45.domaincontrol.com`, `ns46.domaincontrol.com` |

## Proposed cutover order (not applied)

1. In the repo’s **Settings → Pages**, add the custom domain (`burnsbaptistchurch.com`). Saving creates a `CNAME` file on the publishing branch. Do not add that file in this documentation PR.
2. Add the verification **TXT** at `_github-pages-challenge-CodyTVWeber` using the value GitHub shows. Confirm with `dig` (see GitHub verifying docs). Complete verification in GitHub.
3. Swap apex **A** records to the four GitHub Pages IPs (remove `160.153.0.46`). Optionally add the four **AAAA** records.
4. Point **www** CNAME to `codytvweber.github.io` (no repository path).
5. Wait for DNS propagation (up to 24 hours). Confirm with `dig`. When available, enable **Enforce HTTPS** in Pages settings.
6. Leave MX and SPF untouched.

GitHub tip (managing custom domain): add the custom domain in Pages **before** pointing DNS at GitHub, so another party cannot claim the hostname. GitHub also recommends verifying the domain (account Pages settings) to reduce takeover risk; verification can run before or with the repo custom-domain step. Prefer verifying before relying on DNS alone.

## GitHub docs check (2026-12-21)

Sources used (CodyTVWeber repos first for workflow; public GitHub docs for record values):

- [Managing a custom domain for your GitHub Pages site](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- [Verifying your custom domain for GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)

| Proposed fact | GitHub docs | Match? |
|---|---|---|
| Apex A: `185.199.108.153` … `185.199.111.153` | Same four A values | Match |
| Optional AAAA: `2606:50c0:8000::153` … `8003::153` | Same four AAAA values | Match |
| www CNAME → `USERNAME.github.io` without repo path | Same; example uses `<user>.github.io` | Match (`codytvweber.github.io`) |
| Verification TXT host `_github-pages-challenge-USERNAME` | Same pattern for user sites | Match (`CodyTVWeber`) |
| Add domain in Pages before DNS swap | Docs warn configuring DNS before adding the domain on GitHub risks takeover | Match intent |
| Verify before or while securing the domain | Docs recommend verifying prior to adding the domain to the repository | Note: kickoff order is Pages custom domain → TXT verify → A/www swap. Verification at account Pages can still precede DNS swaps; keep TXT value as GitHub’s generated string only |

**Mismatch:** none on IP or CNAME target values. Order note only: GitHub prefers account-level verification before the repo custom domain; this plan’s apply order still verifies before A/www swaps.

## Concrete steps (this PR)

1. Add this dated plan under `docs/plans/2026/12/`.
2. Commit on `cursor/github-pages-dns-cutover-1f47`. Push. Open PR to `main`.
3. Do not merge. Do not push `main`. Do not touch GoDaddy, Pages settings, or add a `CNAME` file.

## Risks

| Risk | Mitigation |
|---|---|
| Agent treats this doc as apply permission | Explicit OK + vault login required; AGENTS red line unchanged |
| Invented TXT challenge value | Placeholder only; copy from GitHub UI at apply time |
| Mail breakage | MX and SPF listed as keep-unchanged |

## Monitoring plan

No runtime change: monitoring skipped.

## Criteria

- AC-1…AC-6 from align `spec.md`: proposed records, keep-unchanged mail/SPF, order, red-line / OK / vault blocker, GitHub docs check, branch+PR with `main` and AGENTS.md untouched.

## Verification

No runtime change: pyramid skipped.

Checks for this docs PR:

- `git diff origin/main --name-only` lists only this plan path (plus any intentional docs under the same topic).
- File contains the four A IPs, optional AAAA, www → `codytvweber.github.io`, TXT host with placeholder, MX/SPF keep lines, and the AGENTS red-line / Cody OK statement.
- No `CNAME` at repo root; `AGENTS.md` unchanged vs `origin/main`.

## Out of scope

- Live DNS or GoDaddy edits
- Repo `CNAME` file or Pages custom-domain setting changes
- Editing `AGENTS.md` / `CLAUDE.md`
- Merging to `main`
- WordPress / Color Theory host teardown steps beyond DNS
