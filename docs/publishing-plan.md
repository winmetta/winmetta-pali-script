# Publishing `@winmetta/pali-script` to npm (plan)

This is a maintainer plan, not a user guide. Publishing is a public release and needs the maintainers' approval each time. Status (2026-12-21): the package is still `"private": true`, nothing is published, and the release workflow (`.github/workflows/release.yml`) is in place but has never run. The name `@winmetta/pali-script` was free on npm on 2026-12-21.

## What is in place

- `package.json` builds to `dist/` (JavaScript plus `.d.ts`), points `exports` at `dist`, limits `files` to `dist`, `README.md` and `LICENSE`, and has `publishConfig.access: "public"`.
- CI runs `npm run check-pack`, which fails if a file that `exports` points at is missing from the tarball `npm publish` would upload.
- `.github/workflows/release.yml` runs when a tag `v<version>` is pushed. It uses npm **trusted publishing** (GitHub's OIDC token, so no npm token is stored in this repository) with provenance. It refuses a tag that does not match the version in `package.json`, a package that is still `"private": true`, and a tag that is not on `main`. It runs the tests, the type check and `check-pack`, then `npm stage publish --access public --provenance`. That only **stages** the release: a maintainer approves it with 2FA before it is installable, on npmjs.com under the package's Staged Packages tab or with `npm stage approve <stage-id>` (the workflow's token cannot approve).
- `.github/workflows/version-check.yml` checks monthly that Node.js is on the newest LTS in the places Dependabot cannot read (see `.github/version-check.json`). `scripts/check-versions.mjs` is the copy from the `dependency-updates` skill: keep it identical to that copy.

## Before the first release

1. **Decide the first version and the readiness.** Suggested: `0.1.0`. The first release should wait for a native-reader look at the Myanmar output (see `docs/aa-form.md` for the open contexts) and for a decision on whether `@winmetta/pali-text` will depend on this package.
2. **Name and owner.** The `@winmetta` npm organization already owns `@winmetta/mlr`. Check that `@winmetta/pali-script` is still free, and who owns the scope (the details stay in the private operations repository).
3. **First publish by hand.** As for `@winmetta/mlr`, a maintainer runs the first publish from their own terminal, because npm asks for a browser confirmation and a trusted publisher is set up on an existing package. (Whether npm lets you register a trusted publisher before the package exists was not checked: read the npm documentation before relying on it.)
4. **Trusted publisher, one time.** An npm owner of the scope opens npmjs.com, the package's Settings, Trusted Publisher: GitHub Actions, organization `winmetta`, repository `winmetta-pali-script`, workflow filename `release.yml`, no environment, and leaves "Allow `npm publish`" and "Allow `npm dist-tag`" **unticked**.

## Making a release

1. In a pull request, set the version in `package.json` (and in `package-lock.json`), remove `"private": true` for the first release, and update `README.md` if it says the package is unpublished. Merge it.
2. From `main`, push the tag: `git tag v0.1.0 && git push origin v0.1.0`.
3. Wait for the Release workflow to stage the package, then approve the staged version with 2FA.
4. Announce only after the package is installable (`npm install @winmetta/pali-script`).

Pushing a tag and approving are each a public-release decision for the maintainers. Agents do not push release tags or approve staged packages.

## Versioning

Follow semantic versioning. While the version is `0.x`, a minor release may change output (for example a spelling rule in `docs/aa-form.md`); from `1.0.0`, a change to what a given input converts to is a major release.
