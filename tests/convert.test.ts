import { describe, expect, it } from "vitest";
import {
  PaliScriptError,
  iastToMyanmar,
  myanmarToIast,
  transliterate,
  validate,
} from "../src/index.js";

// Pairs checked by hand against Burmese-script Pāḷi spelling.
const PAIRS: [iast: string, myanmar: string][] = [
  ["buddha", "ဗုဒ္ဓ"],
  ["dhamma", "ဓမ္မ"],
  ["saṅgha", "သင်္ဃ"],
  ["saṃgha", "သံဃ"],
  ["saṅkhāra", "သင်္ခါရ"],
  ["paññā", "ပညာ"],
  ["kammaṭṭhāna", "ကမ္မဋ္ဌာန"],
  ["dussa", "ဒုဿ"],
  ["vassāna", "ဝဿာန"],
  // Tall or short aa follows the printed Sixth Synod books (docs/aa-form.md).
  ["cakkhāyatanaṃ", "စက္ခာယတနံ"],
  ["sikkhā", "သိက္ခာ"],
  ["khippābhiññaṃ", "ခိပ္ပါဘိညံ"],
  ["upādā", "ဥပါဒါ"],
  ["dānaṃ", "ဒါနံ"],
  ["dvāra", "ဒွါရ"],
  ["jivhā", "ဇိဝှါ"],
  ["adoso", "အဒေါသော"],
  ["sammāsaṅkappo", "သမ္မာသင်္ကပ္ပေါ"],
  ["buddhā", "ဗုဒ္ဓါ"],
  ["saddā", "သဒ္ဒါ"],
  ["aggā", "အဂ္ဂါ"],
  ["gaṅgā", "ဂင်္ဂါ"],
  ["sampā", "သမ္ပာ"],
  ["andhā", "အန္ဓာ"],
  ["dhammā", "ဓမ္မာ"],
  ["nañssa", "နဉ္ဿ"],
  ["mettā", "မေတ္တာ"],
  ["brahma", "ဗြဟ္မ"],
  ["tuyhaṃ", "တုယှံ"],
  ["kiñci", "ကိဉ္စိ"],
  ["evaṃ me sutaṃ", "ဧဝံ မေ သုတံ"],
  [
    "namo tassa bhagavato arahato sammāsambuddhassa",
    "နမော တဿ ဘဂဝတော အရဟတော သမ္မာသမ္ဗုဒ္ဓဿ",
  ],
];

describe("transliterate", () => {
  it.each(PAIRS)("%s ⇄ %s", (iast, myanmar) => {
    expect(iastToMyanmar(iast)).toBe(myanmar);
    expect(myanmarToIast(myanmar)).toBe(iast);
    expect(transliterate(iast, "iast", "mymr")).toBe(myanmar);
  });

  it("reads uppercase, ṁ and decomposed IAST", () => {
    expect(iastToMyanmar("Dhamma")).toBe("ဓမ္မ");
    expect(iastToMyanmar("evaṁ")).toBe("ဧဝံ");
    expect(iastToMyanmar("ṭha\u0304na")).toBe("ဌာန");
  });

  it("returns the normalized text when the scripts are the same", () => {
    expect(transliterate("dha\u0304mma", "iast", "iast")).toBe("dhāmma");
    expect(transliterate("ဓမ္မ", "mymr", "mymr")).toBe("ဓမ္မ");
  });

  it("rejects text that is not Pāḷi unless strict is off", () => {
    expect(() => iastToMyanmar("fox")).toThrow(PaliScriptError);
    expect(() => myanmarToIast("ကြောင်း")).toThrow(PaliScriptError);
    expect(() => iastToMyanmar("fox", { strict: false })).not.toThrow();
  });

  it("rejects an unknown script", () => {
    // @ts-expect-error a script this package does not handle
    expect(() => transliterate("x", "iast", "thai")).toThrow(RangeError);
  });
});

describe("validate", () => {
  it("accepts Pāḷi in both scripts, with punctuation and digits", () => {
    expect(validate("Evaṃ me sutaṃ, 12.", "iast").valid).toBe(true);
    expect(validate("ဧဝံ မေ သုတံ။ ၁၂", "mymr").valid).toBe(true);
    expect(validate("gotrabhū ḷa ñāṇa", "iast").valid).toBe(true);
  });

  it("flags letters outside the Pāḷi alphabet in IAST", () => {
    for (const word of ["fox", "śūnya", "ṛṣi", "kṣatriya", "duḥkha", "queen"]) {
      const result = validate(word, "iast");
      expect(result.valid, word).toBe(false);
      expect(result.issues[0].code).toBe("unsupported-character");
    }
    expect(validate("ādf", "iast").issues[0]).toMatchObject({
      index: 2,
      char: "f",
    });
  });

  it("flags Burmese that is not used in Pāḷi", () => {
    // tone marks ့ း, and the letters ဢ and ဨ are not used in Pāḷi
    for (const word of ["ကြောင်း", "မိန့်", "ဢ", "ဨ"])
      expect(validate(word, "mymr").valid, word).toBe(false);
  });

  it("flags Zawgyi, wrong mark order and dangling signs", () => {
    expect(validate("\u1031မတ္တာ", "mymr").valid).toBe(false);
    expect(validate("\u102c\u1031က", "mymr").valid).toBe(false);
    expect(validate("က\u102c\u1031", "mymr").issues[0].code).toBe(
      "non-canonical-order",
    );
    expect(validate("က္", "mymr").valid).toBe(false);
    expect(validate("က််", "mymr").valid).toBe(false);
    expect(validate("ကီု", "mymr").valid).toBe(false);
    expect(validate(" ်က", "mymr").valid).toBe(false);
  });

  it("flags Latin and Devanagari mixed into Myanmar text", () => {
    expect(validate("ဓမ္မ dhamma", "mymr").valid).toBe(false);
    expect(validate("धम्म", "iast").valid).toBe(false);
  });
});
