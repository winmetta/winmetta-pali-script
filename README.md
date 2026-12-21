# winmetta-pali-script

**`@winmetta/pali-script`** is a small TypeScript library for Pāḷi written in the scripts that Theravāda communities use. It does three things (the typing part is not written yet):

1. **Transliterate** Pāḷi text from one script to another.
2. **Validate** that a text is valid Pāḷi in a given script, so ordinary Burmese words or stray letters are reported instead of passed through.
3. **Type** Pāḷi with an input method (IME): the reader types plain ASCII keys and gets the script they want.

It runs in the browser and in Node, with no server.

## Status

**Transliteration and validation work for two scripts; the IME is not written yet.** The package is private and not yet published to npm.

| Script                 | Code   |
| ---------------------- | ------ |
| Roman, IAST            | `iast` |
| Myanmar (Burmese) Pāḷi | `mymr` |

More scripts (Devanagari, Sinhala, Thai, Khmer, Lao, Tai Tham and others) come later.

## Usage

```ts
import { transliterate, validate } from "@winmetta/pali-script";

transliterate("saṅkhāra", "iast", "mymr"); // "သင်္ခါရ"
transliterate("သင်္ခါရ", "mymr", "iast"); // "saṅkhāra"

validate("fox", "iast");
// { valid: false, text: "fox", issues: [{ code: "unsupported-character", index: 0, char: "f", … }] }
```

`transliterate` throws a `PaliScriptError` (with the list of `issues`) when the input is not valid Pāḷi in its script. Pass `{ strict: false }` to convert without checking.

`validate` checks letters and structure only. For IAST it accepts the Pāḷi alphabet (`ṁ` as well as `ṃ`) plus spaces, digits and punctuation. For Myanmar it accepts the letters Pāḷi uses, requires canonical Unicode mark order, and reports Zawgyi-style or dangling signs, Burmese tone marks (`့` `း`) and letters Pāḷi does not use. It does not look words up, so a made-up word that uses the right letters passes.

Conversion drops letter case and always writes `ṃ`.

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
