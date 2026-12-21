# Task runner for winmetta-pali-script (https://just.systems; installed by the org bootstrap).
# Run `just` with no arguments to list every recipe. Recipes run from the repo root and wrap
# the npm scripts in package.json.
#
# Deliberately NOT here: `npm publish` and anything else that changes live systems.

set quiet

# Show this help (the default when you type `just`).
[private]
default:
    echo "winmetta-pali-script: common tasks"
    echo
    echo "Usage: just <recipe> [args]      Example: just test"
    echo "       just --show <recipe>      Show what a recipe runs"
    echo
    just --list --unsorted --list-heading '' --list-prefix '  '

# Install locked dependencies (npm ci) and the git hooks (lefthook install).
[group('setup')]
setup:
    npm ci
    lefthook install

# Run the Vitest suite once.
[group('quality')]
test:
    npm test

# Type-check sources and tests (tsc --noEmit).
[group('quality')]
typecheck:
    npm run typecheck

# Check that every file the package exports is in the tarball npm would publish (builds first).
[group('quality')]
check-pack:
    npm run check-pack

# Compile to dist/.
[group('develop')]
build:
    npm run build

# Run the pre-commit hooks on every file: Markdown, JSON and YAML format, actionlint, typecheck (needs the mise tools and `just setup`).
[group('quality')]
lint:
    lefthook run pre-commit --all-files

# Everything CI runs, in CI's order: lint (includes typecheck), secret scan of the history, test, build, package contents.
[group('quality')]
check: lint secrets-history test build check-pack

# Scan staged changes for secrets (needs gitleaks).
[group('quality')]
secrets:
    gitleaks git --staged --redact

# Compare conversion and validation with a local VRI tipitaka-xml clone (needs `just build`; the text is non-commercial, keep it outside the repo). Optional second argument: file name prefix, such as s01.
[group('quality')]
corpus-check path prefix='':
    node scripts/corpus-check.mjs {{path}} {{prefix}}

# Scan the whole git history for secrets (needs gitleaks).
[group('quality')]
secrets-history:
    gitleaks git --redact --no-banner
