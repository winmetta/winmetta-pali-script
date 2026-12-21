/** Alphabet and structure checks for Pāḷi written in IAST or Myanmar script. */
import { canonicalizeMyanmar } from "./normalize.js";
import type { Script } from "./index.js";

export type IssueCode =
  "unsupported-character" | "non-canonical-order" | "misplaced-sign";

export interface Issue {
  code: IssueCode;
  /** UTF-16 offset into `ValidationResult.text`. */
  index: number;
  /** The offending character, or an empty string when the problem is an order. */
  char: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  /** The input in NFC; for Myanmar, also in canonical mark order. `issues[].index` points into it. */
  text: string;
  issues: Issue[];
}

/** Whitespace, digits and punctuation that may sit between Pāḷi words in any script. */
const NEUTRAL = /^[\s\d!-/:-@[-`{-~‘’“”–—…]$/u;
/** The Pāḷi alphabet in IAST (both cases); aspirates are a consonant plus `h`, so `h` covers them. */
const IAST_LETTERS = /^[aāiīuūeokgṅcjñṭḍṇtdnpbmyrlḷvshṃṁ]$/iu;

function validateIast(input: string): ValidationResult {
  const text = input.normalize("NFC").replaceAll("l\u0324", "ḷ");
  const issues: Issue[] = [];
  let index = 0;
  for (const char of text) {
    if (!IAST_LETTERS.test(char) && !NEUTRAL.test(char))
      issues.push({
        code: "unsupported-character",
        index,
        char,
        message: `“${char}” is not a letter of the Pāḷi alphabet in IAST`,
      });
    index += char.length;
  }
  return { valid: issues.length === 0, text, issues };
}

/** Consonants က–အ (အ carries vowels), ဿ, and the independent vowels Pāḷi uses. */
const MY_LETTER = /^[\u1000-\u1021\u103f\u1023-\u1027\u1029]$/u;
/** Marks that must follow a letter: vowel signs, anusvara, virama, asat and the medials. */
const MY_SIGN = /^[\u102b-\u1031\u1036\u1039\u103a-\u103e]$/u;
const MY_NEUTRAL = /^[\u1040-\u1049\u104a\u104b]$/u;

function validateMyanmar(input: string): ValidationResult {
  const text = canonicalizeMyanmar(input);
  const issues: Issue[] = [];
  if (text !== input.normalize("NFC")) {
    let first = 0;
    const original = input.normalize("NFC");
    while (first < text.length && text[first] === original[first]) first++;
    issues.push({
      code: "non-canonical-order",
      index: first,
      char: "",
      message:
        "not in canonical Unicode form: marks out of order, or ဥ written where ဉ is meant (the text may be Zawgyi or typed in a different order)",
    });
  }
  const bad = text.matchAll(
    /\u103a{2,}|[\u102d\u102e]{2,}|[\u102f\u1030]{2,}|[\u102d\u102e][\u102f\u1030]/gu,
  );
  for (const match of bad)
    issues.push({
      code: "misplaced-sign",
      index: match.index,
      char: match[0],
      message: `the signs “${match[0]}” cannot be combined`,
    });
  const chars = [...text];
  let index = 0;
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    const prev = chars[i - 1];
    if (MY_SIGN.test(char)) {
      const afterKinzi = char === "\u1039" && chars[i - 2] === "\u1004";
      const needsLetter = prev === undefined || !/[\u1000-\u103f]/u.test(prev);
      if (needsLetter)
        issues.push({
          code: "misplaced-sign",
          index,
          char,
          message: `the sign “${char}” has no letter to attach to`,
        });
      else if (
        char === "\u1039" &&
        !afterKinzi &&
        !/[\u1000-\u1021]/u.test(prev)
      )
        issues.push({
          code: "misplaced-sign",
          index,
          char,
          message: "a stacking sign must follow a consonant",
        });
      else if (
        char === "\u1039" &&
        !/[\u1000-\u1021\u103f]/u.test(chars[i + 1] ?? "")
      )
        issues.push({
          code: "misplaced-sign",
          index,
          char,
          message: "a stacking sign must be followed by a consonant",
        });
    } else if (
      !MY_LETTER.test(char) &&
      !MY_NEUTRAL.test(char) &&
      !NEUTRAL.test(char)
    ) {
      issues.push({
        code: "unsupported-character",
        index,
        char,
        message: `“${char}” (U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}) is not used in Pāḷi`,
      });
    }
    index += char.length;
  }
  return { valid: issues.length === 0, text, issues };
}

/**
 * Check that `text` is written with the Pāḷi alphabet of `script`, in well-formed order. This
 * checks letters and structure only; it does not look words up, so a made-up word still passes.
 */
export function validate(text: string, script: Script): ValidationResult {
  return script === "iast" ? validateIast(text) : validateMyanmar(text);
}
