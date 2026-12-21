# Tall `ါ` or short `ာ`

Both signs write the same vowel. In Pāḷi printed in Myanmar script the choice depends on the consonant cluster before the sign. `iastToMyanmar` follows the printed Sixth Synod (Chaṭṭha Saṅgāyana) books. The VRI Myanmar text is generated from a Devanagari master and differs from the print in many places, so it is not the reference. (With `ေ` before the consonant the signs are `ေါ` and `ော`; the same table applies.)

## The rule

| Context                                             | Sign  | Examples         |
| --------------------------------------------------- | ----- | ---------------- |
| Plain `ခ ဂ ဒ ပ ဝ`, no medial                        | tall  | `ခါ ဂါ ဒါ ပါ ဝါ` |
| Plain `င`                                           | tall  | `ငါ`             |
| Medial `ဒွ ခွ ဝှ`                                      | tall  | `ဒွါရ ခွါ ဇိဝှါ`     |
| Stacks `ဒ္ဓ ပ္ပ ဂ္ဂ ဒ္ဒ ပ္ဖ ဂ္ဃ`                          | tall  | `ဗုဒ္ဓါ သဒ္ဒါ အဂ္ဂါ` |
| Kinzi `င်္ခ င်္ဂ`                                       | tall  | `ဂင်္ဂါ`           |
| Stacks `က္ခ မ္ပ န္ဓ`, every other stack, kinzi `င်္ဃ င်္က` | short | `သိက္ခာ သမ္ပာ အန္ဓာ` |
| Every other plain consonant, including `ဓ`          | short | `ကာ စာ ဓာ မာ`    |
| Every other medial (`ဒြ ဂြ ချ ပြ ...`)              | short | `ဒြာ`            |

## Evidence and what is not settled

The table comes from OCR of the printed Sixth Synod scans (thousands of anchored examples in the common contexts, two scan families), a glyph check and a maintainer's look at samples. No context is recorded as checked by a person on every example.

- **Plain `င`:** no printed sample exists (plain `င` before an aa sign occurs in no root-text volume). Tall is a maintainer decision, supported by modern Burmese prose.
- **No occurrences in any book, so provisional:** stacks `မ္ဓ ယ္ဓ ရ္ဓ`. They take the short sign here.
- **Not tested, short by default:** `ဈ`, `ဇ္ဈ`, `ဏ္ဏ`, `ဋ္ဋ`, `ဍ္ဍ`, kinzi `င်္ချ`, and rare stacks such as `ဇ္ဂ`, `က္ဂ`.
- `just corpus-check` lists, per context, how many words differ from VRI and marks the contexts without a printed sample with `*`.
