# Publishing `@winmetta/pali-script` to npm (plan)

This is a maintainer plan, not a user guide. Publishing is a public release and needs the maintainers' approval each time. Status (2026-12-21): `0.1.0` was published to npm by a maintainer on 2026-12-21 (no provenance, as it did not come from GitHub Actions). `0.1.1` was released the same day through the Release workflow with trusted publishing: a maintainer approved the staged package with 2FA, and npm has SLSA provenance for it.

## What is in place

- `package.json` builds to `dist/` (JavaScript plus `.d.ts`), points `exports` at `dist`, limits `files` to `dist`, `README.md` and `LICENSE`, and has `publishConfig.access: "public"`.
- CI runs `npm run check-pack`, which fails if a file that `exports` points at is missing from the tarball `npm publish` would upload.
- `.github/workflows/release.yml` runs when a tag `v<version>` is pushed. It uses npm **trusted publishing** (GitHub's OIDC token, so no npm token is stored in this repository) with provenance. It refuses a tag that does not match the version in `package.json`, a package that is still `"private": true`, and a tag that is not on `main`. It runs the tests, the type check and `check-pack`, then `npm stage publish --access public --provenance`. That only **stages** the release: a maintainer approves it with 2FA before it is installable, on npmjs.com under the package's Staged Packages tab or with `npm stage approve <stage-id>` (the workflow's token cannot approve).
- `.github/workflows/version-check.yml` checks monthly that Node.js is on the newest LTS in the places Dependabot cannot read (see `.github/version-check.json`). `scripts/check-versions.mjs` is the copy from the `dependency-updates` skill: keep it identical to that copy.

## First release, `0.1.0`, by hand (done)

This is what was done, and what to expect if a package under the scope is published by hand again. Agents do not publish.

1. Sign in: `npm login` (npm asks for a browser confirmation). Check with `npm whoami`.
2. From a clean checkout of `main`: `git pull --ff-only && git status`, then `npm ci && npm test && npm run typecheck && npm run check-pack`.
3. `npm publish --access public`. It runs `prepack` (the build), asks for a browser confirmation and prints `+ @winmetta/pali-script@0.1.0`. **For a new package this only stages the release.** npm creates a placeholder version `0.0.0-stage` ("Temporary Holding Version") and `npm view` still returns 404 until the staged version goes live; in 2026-12-21 it went live about four minutes after the publish, without a separate approval step, and `npm stage list` printed nothing in the meantime.
4. **Do not run `npm publish` again while it is pending.** The second run fails with `409 Conflict ... Cannot publish over previously staged version`.
5. Check: `npm view @winmetta/pali-script version` prints `0.1.0`. In an empty folder, `npm install @winmetta/pali-script` and `node --input-type=module -e "import { transliterate } from '@winmetta/pali-script'; console.log(transliterate('buddha', 'iast', 'mymr'))"` prints `ဗုဒ္ဓ`. The registry integrity matched the local tarball's.
6. **Do not push a `v0.1.0` tag.** The Release workflow would try to stage `0.1.0` again and fail. Tags start with the next release.
7. Set up the trusted publisher (below) so later releases go through the workflow, and validate it with the next release (done with `0.1.1`).

## Trusted publisher, one time

Set up on 2026-12-21 (the package's Settings, Trusted Publisher: GitHub Actions, organization `winmetta`, repository `winmetta-pali-script`, workflow filename `release.yml`, no environment, permission `npm stage publish` only). When it was new, npm showed it as **Pending validation**: "Publish once before Dec 23, 2026, 11:18 AM UTC to validate this configuration". The first release through the Release workflow, `v0.1.1` ([run 50790100937](https://github.com/winmetta/winmetta-pali-script/actions/runs/50790100937)), went through it on 2026-12-21, before that deadline. The package's Settings page has not been checked since to see what status npm shows. To set it up on another package, an npm owner of the scope opens the package's Settings, Trusted Publisher, and enters the same fields; leave "Allow `npm publish`" and "Allow `npm dist-tag`" unticked. If npm gives the new configuration a deadline like the one above, make a release through the workflow before it.

## Making a release

1. In a pull request, set the new version in `package.json` and `package-lock.json` (`npm version <version> --no-git-tag-version`). Merge it.
2. From `main`, push the tag: `git tag v<version> && git push origin v<version>`.
3. Wait for the Release workflow to stage the package, then approve the staged version with 2FA. A staged package can stay in `validating` for about 5 minutes, and `npm stage approve` returns `409` until that finishes; wait and run it again.
4. Announce only after the package is installable (`npm install @winmetta/pali-script`).

Pushing a tag and approving are each a public-release decision for the maintainers. Agents do not push release tags or approve staged packages.

## Versioning

Follow semantic versioning. While the version is `0.x`, a minor release may change output (for example a spelling rule in `docs/aa-form.md`); from `1.0.0`, a change to what a given input converts to is a major release.
