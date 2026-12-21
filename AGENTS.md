# AGENTS.md: Win Metta Pāḷi script library (`winmetta/winmetta-pali-script`)

This repository holds `@winmetta/pali-script`: transliteration, validation and an input method (IME) for Pāḷi in the scripts Theravāda communities use. Read [../.github/AGENTS.md](../.github/AGENTS.md) for organization-wide rules.

## 1. Scope

- **Only Pāḷi.** The library covers Pāḷi text, not ordinary Burmese, Sinhala or other languages. A validator reports text that is not valid Pāḷi in the given script. Do not widen it to general-purpose transliteration.
- **No corpus.** Do not add Tipiṭaka or other Pāḷi text files here, apart from short test samples. The Tipiṭaka text of the Vipassana Research Institute (VRI) is licensed for non-commercial use, and permission to redistribute it has not been given.
- **First release:** IAST (`iast`) and Myanmar (`mymr`) only. More scripts come later; design the mapping tables so one script can be added without touching the others.
- **Myanmar Pāḷi is Unicode only** (`U+1000`–`U+109F`), in canonical storage order. Follow the `burmese-pali-orthography` skill. Never emit Zawgyi.
- **Licences of reused data:** reuse tables only from MIT or public-domain sources and record where each came from. Do not copy from GPL, AGPL or other copyleft projects (for example Aksharamukha, `@pnfo/pali-converter`); read them for reference only.

## 2. Layout

- `src/`: the TypeScript package. `tests/`: Vitest tests.
- Related code: `pali-myanmar-dictionaries/packages/pali-text` (private `@winmetta/pali-text`) already converts Myanmar ⇄ IAST and Sinhala (the IAST ⇄ Myanmar code here was ported from it, with the same tables). Whether script conversion moves here and the dictionary headword key stays there is not decided yet.

## 3. Commands

`just` lists the recipes (`just check` runs everything CI runs):

```bash
npm ci
npm test
npm run typecheck
npm run build
```

## 4. Conventions

- Use `mise` (`mise.toml` pins Node `26` and the check tools), Conventional Commits, and run `local-change-review` before committing. Install the hooks once per clone with `just setup`: Markdown, JSON and YAML format, actionlint, type check, gitleaks. CI job `checks` runs the same hooks on every file plus a gitleaks scan of the history, the tests and the build.
- Publishing to npm is a release and needs the maintainers' approval each time. The package stays `"private": true` until the first release is decided. `.github/workflows/release.yml` stages a release on a `v<version>` tag and a maintainer approves it with 2FA; see `docs/publishing-plan.md`. Never push a release tag or approve a staged package.
- Dependabot opens monthly grouped PRs for npm packages and GitHub Actions. Node.js is pinned by hand in `mise.toml` and `.github/workflows/ci.yml`.
