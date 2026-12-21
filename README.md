# winmetta-pali-script

**`@winmetta/pali-script`** is a small TypeScript library for Pāḷi written in the scripts that Theravāda communities use. It does three things:

1. **Transliterate** Pāḷi text from one script to another.
2. **Validate** that a text is valid Pāḷi in a given script, so ordinary Burmese words or stray letters are reported instead of passed through.
3. **Type** Pāḷi with an input method (IME): the reader types plain ASCII keys and gets the script they want.

It runs in the browser and in Node, with no server.

## Status

**Transliteration, validation and ASCII typing work for two scripts.** The typing core has no DOM code yet: there is no input field or browser adapter. Version 0.1.0 is the first release, so expect output rules (such as the tall and short aa in [docs/aa-form.md](docs/aa-form.md)) to change in minor versions until 1.0.

| Script                 | Code   |
| ---------------------- | ------ |
| Roman, IAST            | `iast` |
| Myanmar (Burmese) Pāḷi | `mymr` |

More scripts (Devanagari, Sinhala, Thai, Khmer, Lao, Tai Tham and others) come later.

## Install

```bash
npm install @winmetta/pali-script
```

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

Conversion drops letter case and always writes `ṃ`. The tall `ါ` or short `ာ` follows the printed Sixth Synod books, by context: tall after plain `ခ ဂ င ဒ ပ ဝ`, after `ဒွ ခွ ဝှ`, in the stacks `ဒ္ဓ ပ္ပ ဂ္ဂ ဒ္ဒ ပ္ဖ ဂ္ဃ` and in kinzi `င်္ခ င်္ဂ`; short elsewhere (`သိက္ခာ`, `ဓာ`). See [docs/aa-form.md](docs/aa-form.md) for the table, the evidence and the contexts that have no printed sample.

### Checked against the Tipiṭaka

`just corpus-check <path to a tipitaka-xml clone>` compares the package with the Myanmar and Roman Tipiṭaka of [VRI](https://github.com/VipassanaTech/tipitaka-xml) (about 10 million words). The text is not in this repository and is licensed for non-commercial use. On 2026-12-20 Myanmar to IAST agreed with VRI's Roman text except for 83 words, and IAST to Myanmar agreed with VRI's Myanmar text except for 128 words, not counting the tall or short aa. VRI's Myanmar text is generated from its Devanagari master and differs from the printed books in the aa form, so that difference is counted apart (279,588 words, listed by context). The other differences are stray Devanagari letters, `§` and similar marks in VRI's own files, and a few misspellings there. `validate` flagged 132 Myanmar paragraphs, almost all for those source problems.

## Typing

Type plain ASCII keys, using the Velthuis scheme, and get Pāḷi letters. Both cases work (`Aa` gives `Ā`).

| Type | Get | Type | Get |
| ---- | --- | ---- | --- |
| `aa` | ā   | `.n` | ṇ   |
| `ii` | ī   | `.l` | ḷ   |
| `uu` | ū   | `.m` | ṃ   |
| `.t` | ṭ   | `"n` | ṅ   |
| `.d` | ḍ   | `~n` | ñ   |

Aspirates keep the `h` after the dotted letter: `kamma.t.thaana` gives `kammaṭṭhāna`. A full stop directly followed by `t`, `d`, `n`, `l` or `m` is read as a rule, so put a space after a full stop. Type `\` before a key to stop a rule (`a\aa` gives `aā`).

```ts
import { asciiToIast, asciiToMyanmar, typeKey } from "@winmetta/pali-script";

asciiToIast('sa"nkhaara'); // "saṅkhāra"
asciiToMyanmar('sa"nkhaara'); // "သင်္ခါရ"

// In a key handler: apply one key to the text before the caret.
typeKey("dhamm", "a"); // "dhamma"
typeKey("dhamma", "a"); // "dhammā"
```

For Myanmar, keep the ASCII the reader typed and show `asciiToMyanmar` of it; a consonant that has no vowel yet shows with an asat (`dh` gives `ဓ်`).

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
