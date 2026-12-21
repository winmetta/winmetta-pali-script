import { describe, expect, it } from "vitest";
import {
  IME_RULES,
  asciiToIast,
  asciiToMyanmar,
  typeKey,
  validate,
} from "../src/index.js";

describe("asciiToIast", () => {
  it.each([
    ["pa~n~naa", "paññā"],
    ['sa"nkhaara', "saṅkhāra"],
    ["kamma.t.thaana", "kammaṭṭhāna"],
    [".thaana", "ṭhāna"],
    ["eva.m me suta.m", "evaṃ me sutaṃ"],
    ["mettaa", "mettā"],
    ["siila", "sīla"],
    ["gotrabhuu", "gotrabhū"],
    ["ku.laa", "kuḷā"],
    ["ga.na", "gaṇa"],
    ["Aananda", "Ānanda"],
    [".Tiikaa", "Ṭīkā"],
    ["a\\aa", "aā"],
    ['"Nanda', "Ṅanda"],
    ["~Naana", "Ñāna"],
  ] as [string, string | undefined][])("%s", (ascii, expected) => {
    if (expected !== undefined) expect(asciiToIast(ascii)).toBe(expected);
    else expect(validate(asciiToIast(ascii), "iast").valid).toBe(true);
  });

  it("leaves a full stop before a space alone", () => {
    expect(asciiToIast("evam. te")).toBe("evam. te");
  });

  it("gives every rule its letter", () => {
    for (const { keys, output } of IME_RULES)
      expect(asciiToIast(keys)).toBe(output);
  });
});

describe("typeKey", () => {
  it("accepts decomposed text before the caret", () => {
    expect(typeKey("a\u0304", "a")).toBe("āa");
    expect(typeKey("dha\u0304", "m")).toBe("dhām");
  });

  it("changes only the end of the text before the caret", () => {
    expect(typeKey("dhamm", "a")).toBe("dhamma");
    expect(typeKey("dhamma", "a")).toBe("dhammā");
    expect(typeKey("ka", "n")).toBe("kan");
    expect(typeKey("k", ".")).toBe("k.");
    expect(typeKey("k.", "t")).toBe("kṭ");
  });

  it("matches asciiToIast one key at a time", () => {
    let text = "";
    for (const key of 'sa"nkhaara pa~n~naa') text = typeKey(text, key);
    expect(text).toBe(asciiToIast('sa"nkhaara pa~n~naa'));
  });
});

describe("asciiToMyanmar", () => {
  it("types Myanmar-script Pāḷi from ASCII", () => {
    expect(asciiToMyanmar('sa"nkhaara')).toBe("သင်္ခါရ");
    expect(asciiToMyanmar("pa~n~naa")).toBe("ပညာ");
    expect(asciiToMyanmar("kamma.t.thaana")).toBe("ကမ္မဋ္ဌာန");
    expect(asciiToMyanmar("eva.m me suta.m")).toBe("ဧဝံ မေ သုတံ");
  });

  it("shows a pending consonant with an asat", () => {
    expect(asciiToMyanmar("dh")).toBe("ဓ်");
    expect(asciiToMyanmar("dha")).toBe("ဓ");
  });
});
