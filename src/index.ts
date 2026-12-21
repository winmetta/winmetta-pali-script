/**
 * Pāḷi script transliteration and validation. The first release covers IAST and Myanmar script.
 */
import { canonicalizeMyanmar } from "./normalize.js";
import { iastToMyanmarRaw, myanmarToIastRaw } from "./translit.js";
import { validate } from "./validate.js";
import type { Issue } from "./validate.js";

export { canonicalizeMyanmar, validate };
export {
  IME_ESCAPE,
  IME_RULES,
  asciiToIast,
  asciiToMyanmar,
  typeKey,
} from "./ime.js";
export type { ImeRule } from "./ime.js";
export type { Issue, IssueCode, ValidationResult } from "./validate.js";

/** Scripts this package handles. */
export const SCRIPTS = ["iast", "mymr"] as const;
/** A script identifier. `mymr` matches the folder name VRI uses for its Myanmar-script Tipiṭaka files. */
export type Script = (typeof SCRIPTS)[number];

export interface TransliterateOptions {
  /**
   * When true (the default), text that is not valid Pāḷi in the source script throws a
   * `PaliScriptError`. When false, it is converted as far as possible without checking.
   */
  strict?: boolean;
}

/** Thrown in strict mode when the input is not valid Pāḷi in its script. */
export class PaliScriptError extends Error {
  readonly issues: Issue[];
  constructor(script: Script, issues: Issue[]) {
    super(
      `Not valid Pāḷi in ${script}: ${issues[0]?.message ?? "unknown problem"}`,
    );
    this.name = "PaliScriptError";
    this.issues = issues;
  }
}

/** Convert Pāḷi `text` from one script to another. Converting a script to itself only normalizes it. */
export function transliterate(
  text: string,
  from: Script,
  to: Script,
  options: TransliterateOptions = {},
): string {
  if (!SCRIPTS.includes(from))
    throw new RangeError(`Unknown script: ${String(from)}`);
  if (!SCRIPTS.includes(to))
    throw new RangeError(`Unknown script: ${String(to)}`);
  const checked = validate(text, from);
  if (options.strict !== false && !checked.valid)
    throw new PaliScriptError(from, checked.issues);
  if (from === to)
    return from === "iast" ? text.normalize("NFC") : checked.text;
  return from === "iast"
    ? iastToMyanmarRaw(text)
    : myanmarToIastRaw(text).normalize("NFC");
}

/** Convert IAST to Myanmar script. See `transliterate`. */
export function iastToMyanmar(
  text: string,
  options?: TransliterateOptions,
): string {
  return transliterate(text, "iast", "mymr", options);
}

/** Convert Myanmar-script Pāḷi to IAST. See `transliterate`. */
export function myanmarToIast(
  text: string,
  options?: TransliterateOptions,
): string {
  return transliterate(text, "mymr", "iast", options);
}
