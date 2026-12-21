# winmetta-pali-script

**`@winmetta/pali-script`** is a small TypeScript library for Pāḷi written in the scripts that Theravāda communities use. It will do three things:

1. **Transliterate** Pāḷi text from one script to another.
2. **Validate** that a text is valid Pāḷi in a given script, so ordinary Burmese words or stray letters are reported instead of passed through.
3. **Type** Pāḷi with an input method (IME): the reader types plain ASCII keys and gets the script they want.

It runs in the browser and in Node, with no server.

## Status

**Skeleton only.** The package is private and not yet published to npm. The first release is planned to cover two scripts:

| Script                 | Code   |
| ---------------------- | ------ |
| Roman, IAST            | `iast` |
| Myanmar (Burmese) Pāḷi | `mymr` |

More scripts (Devanagari, Sinhala, Thai, Khmer, Lao, Tai Tham and others) come later.

## What this repository does not hold

This is a library, not a corpus. It does not contain, and will not maintain, the text of the Tipiṭaka. Sources of Pāḷi text have their own licences and owners.

## Development

Tools are pinned in `mise.toml`. [`just`](https://just.systems) lists the recipes; the underlying commands are the `npm` scripts in `package.json`.

```bash
just setup    # npm ci and the git hooks
just check    # everything CI runs
```

Without `just`: `npm ci`, `npm test`, `npm run typecheck`, `npm run build`.

## Licence

[MIT](LICENSE).
