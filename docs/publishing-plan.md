# Publishing `@winmetta/pali-script` to npm (plan)

This is a maintainer plan, not a user guide. Publishing is a public release and needs the maintainers' approval each time. Status (2026-12-21): version `0.1.0` is prepared and `"private": true` is removed, but nothing is published yet. The first publish is done by a maintainer by hand (below). The release workflow (`.github/workflows/release.yml`) has never run. The name `@winmetta/pali-script` was free on npm on 2026-12-21.

## What is in place

- `package.json` builds to `dist/` (JavaScript plus `.d.ts`), points `exports` at `dist`, limits `files` to `dist`, `README.md` and `LICENSE`, and has `publishConfig.access: "public"`.
- CI runs `npm run check-pack`, which fails if a file that `exports` points at is missing from the tarball `npm publish` would upload.
- `.github/workflows/release.yml` runs when a tag `v<version>` is pushed. It uses npm **trusted publishing** (GitHub's OIDC token, so no npm token is stored in this repository) with provenance. It refuses a tag that does not match the version in `package.json`, a package that is still `"private": true`, and a tag that is not on `main`. It runs the tests, the type check and `check-pack`, then `npm stage publish --access public --provenance`. That only **stages** the release: a maintainer approves it with 2FA before it is installable, on npmjs.com under the package's Staged Packages tab or with `npm stage approve <stage-id>` (the workflow's token cannot approve).
- `.github/workflows/version-check.yml` checks monthly that Node.js is on the newest LTS in the places Dependabot cannot read (see `.github/version-check.json`). `scripts/check-versions.mjs` is the copy from the `dependency-updates` skill: keep it identical to that copy.

## First release, `0.1.0`, by hand

Done in the release pull request: version `0.1.0` in `package.json` and `package-lock.json`, `"private": true` removed, README updated. After it is merged, a maintainer who is an owner of the `@winmetta` npm scope does the following from their own terminal. Agents do not publish.

1. Sign in: `npm login` (npm asks for a browser confirmation and 2FA). Check with `npm whoami`.
2. From a clean checkout of `main` at the merge commit: `git switch main && git pull --ff-only && git status` (must be clean), then `npm ci && npm test && npm run typecheck && npm run check-pack`.
3. Look at what will be uploaded: `npm pack --dry-run` (only `dist/`, `README.md`, `LICENSE` and `package.json`).
4. Publish: `npm publish --access public`. It runs `prepack` (the build) first and asks for a one-time code or browser confirmation. `--provenance` only works from GitHub Actions, so the first release has none.
5. Check: `npm view @winmetta/pali-script version` prints `0.1.0`; in an empty folder, `npm install @winmetta/pali-script` and `node --input-type=module -e "import { transliterate } from '@winmetta/pali-script'; console.log(transliterate('buddha', 'iast', 'mymr'))"` prints `ဗုဒ္ဓ`.
6. **Do not push a `v0.1.0` tag.** The Release workflow would try to stage `0.1.0` again and fail, because that version already exists. Tags start with the next release, `v0.1.1` or `v0.2.0`.
7. Set up the trusted publisher on npmjs.com (below) so later releases go through the workflow.

## Trusted publisher, one time

After the package exists: an npm owner of the scope opens npmjs.com, the package's Settings, Trusted Publisher: GitHub Actions, organization `winmetta`, repository `winmetta-pali-script`, workflow filename `release.yml`, no environment, and leaves "Allow `npm publish`" and "Allow `npm dist-tag`" **unticked**.

## Making a release

1. In a pull request, set the new version in `package.json` and `package-lock.json` (`npm version <version> --no-git-tag-version`). Merge it.
2. From `main`, push the tag: `git tag v<version> && git push origin v<version>`.
3. Wait for the Release workflow to stage the package, then approve the staged version with 2FA.
4. Announce only after the package is installable (`npm install @winmetta/pali-script`).

Pushing a tag and approving are each a public-release decision for the maintainers. Agents do not push release tags or approve staged packages.

## Versioning

Follow semantic versioning. While the version is `0.x`, a minor release may change output (for example a spelling rule in `docs/aa-form.md`); from `1.0.0`, a change to what a given input converts to is a major release.
