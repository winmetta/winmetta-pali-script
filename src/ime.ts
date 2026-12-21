/**
 * ASCII typing (IME) for Pāḷi. The reader types plain keys; the library supplies the diacritics.
 * The keys follow the Velthuis scheme, the best-documented ASCII convention for Pāḷi and Sanskrit.
 * Only the keys Pāḷi needs are included.
 */
import { iastToMyanmar } from "./index.js";

/** One typing rule: typing the two keys in a row produces `output` (lower case). */
export interface ImeRule {
  /** What the reader types, for example `aa` or `.t`. */
  keys: string;
  output: string;
}

/** Every typing rule, for documentation and on-screen key help. Both cases work (`Aa` gives `Ā`). */
export const IME_RULES: readonly ImeRule[] = [
  { keys: "aa", output: "ā" },
  { keys: "ii", output: "ī" },
  { keys: "uu", output: "ū" },
  { keys: ".t", output: "ṭ" },
  { keys: ".d", output: "ḍ" },
  { keys: ".n", output: "ṇ" },
  { keys: ".l", output: "ḷ" },
  { keys: ".m", output: "ṃ" },
  { keys: '"n', output: "ṅ" },
  { keys: "~n", output: "ñ" },
];

/** The key that, typed before another key, stops a rule from firing (`a\a` gives `aa`). */
export const IME_ESCAPE = "\\";

const rules = new Map(IME_RULES.map((rule) => [rule.keys, rule.output]));

/**
 * Apply one typed key to the text before the caret and return the new text before the caret.
 * Use it from a key handler; only the last character is ever changed.
 */
export function typeKey(beforeCaret: string, key: string): string {
  const before = beforeCaret.normalize("NFC");
  if (before.endsWith(IME_ESCAPE)) return before.slice(0, -1) + key;
  if (key === IME_ESCAPE) return before + key;
  const last = before.slice(-1);
  const pair = (last + key).toLowerCase();
  const output = rules.get(pair);
  if (output === undefined) return before + key;
  // `.t`, `"n` and `~n` take their case from the letter typed second, not from the mark.
  const caseSource = /\p{L}/u.test(last) ? last : key;
  const cased =
    caseSource !== caseSource.toLowerCase() ? output.toUpperCase() : output;
  return before.slice(0, -1) + cased;
}

/** Turn a whole ASCII string into IAST, as if every key had been typed in order. */
export function asciiToIast(ascii: string): string {
  let text = "";
  for (const char of ascii) text = typeKey(text, char);
  return text.normalize("NFC");
}

/**
 * Turn a whole ASCII string into Myanmar-script Pāḷi. A trailing consonant shows with an asat
 * (`dh` gives `ဓ်`) until the reader types its vowel.
 */
export function asciiToMyanmar(ascii: string): string {
  return iastToMyanmar(asciiToIast(ascii), { strict: false });
}
