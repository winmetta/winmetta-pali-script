/** Roman Pāḷi to Myanmar tables and cluster rendering, used by IAST to Myanmar conversion. */

export const romanToMyanmar: Record<string, string> = {
  kh: "ခ",
  gh: "ဃ",
  ch: "ဆ",
  jh: "ဈ",
  ṭh: "ဌ",
  ḍh: "ဎ",
  th: "ထ",
  dh: "ဓ",
  ph: "ဖ",
  bh: "ဘ",
  k: "က",
  g: "ဂ",
  ṅ: "င",
  c: "စ",
  j: "ဇ",
  ñ: "ဉ",
  ṭ: "ဋ",
  ḍ: "ဍ",
  ṇ: "ဏ",
  t: "တ",
  d: "ဒ",
  n: "န",
  p: "ပ",
  b: "ဗ",
  m: "မ",
  y: "ယ",
  r: "ရ",
  l: "လ",
  v: "ဝ",
  s: "သ",
  h: "ဟ",
  ḷ: "ဠ",
};
export const independentVowels: Record<string, string> = {
  ā: "အာ",
  a: "အ",
  ī: "ဤ",
  i: "ဣ",
  ū: "ဦ",
  u: "ဥ",
  e: "ဧ",
  o: "ဩ",
};
export const dependentVowels: Record<string, string> = {
  a: "",
  i: "ိ",
  ī: "ီ",
  u: "ု",
  ū: "ူ",
  e: "ေ",
};

/** Plain consonants that take the tall sign: ခ ဂ င ဒ ပ ဝ. Plain င has no printed sample: decided by the Tech Lead. */
const TALL_PLAIN = ["ခ", "ဂ", "င", "ဒ", "ပ", "ဝ"];
/** The only consonant and medial pairs that take the tall sign: ဒွ ခွ ဝှ. Other medials take the short ာ. */
const TALL_MEDIAL = ["ဒွ", "ခွ", "ဝှ"];
/** Stacks that take the tall sign. Every other stack takes the short ာ, such as က္ခ မ္ပ န္ဓ. */
const TALL_STACKS = ["ဒဓ", "ပပ", "ဂဂ", "ဒဒ", "ပဖ", "ဂဃ"];
/** Kinzi clusters that take the tall sign: င်္ခ င်္ဂ. */
const TALL_KINZI = ["ခ", "ဂ"];

export function renderCluster(consonants: string[], vowel?: string): string {
  const remaining = [...consonants];
  let prefix = "";
  if (
    remaining.length >= 2 &&
    remaining[0] === "ṅ" &&
    ["k", "kh", "g", "gh", "ṅ"].includes(remaining[1])
  ) {
    prefix = "င်္";
    remaining.shift();
  }
  const medials: string[] = [];
  if (
    remaining.length >= 2 &&
    remaining.at(-1) === "h" &&
    ["ñ", "ṇ", "n", "m", "y", "l", "v", "ḷ", "ṅ"].includes(remaining.at(-2)!)
  ) {
    medials.unshift("ှ");
    remaining.pop();
  }
  if (
    remaining.length >= 2 &&
    remaining.at(-1) === "v" &&
    remaining.at(-2) !== "v"
  ) {
    medials.unshift("ွ");
    remaining.pop();
  }
  if (
    remaining.length >= 2 &&
    remaining.at(-1) === "r" &&
    remaining.at(-2) !== "r"
  ) {
    medials.unshift("ြ");
    remaining.pop();
  }
  if (remaining.length >= 2 && remaining.at(-1) === "y") {
    medials.unshift("ျ");
    remaining.pop();
  }
  const med = medials.join("");
  const subscriptS =
    remaining.length >= 3 &&
    remaining.at(-1) === "s" &&
    remaining.at(-2) === "s";
  if (subscriptS) remaining.splice(-2, 2, "ss");
  let base: string;
  let subs: string;
  if (remaining.join(" ") === "s s" && !prefix) {
    base = "ဿ";
    subs = "";
  } else if (remaining.join(" ") === "ñ ñ" && !prefix) {
    base = "ည";
    subs = "";
  } else {
    base = romanToMyanmar[remaining[0]];
    subs = remaining
      .slice(1)
      .map((c) => "္" + (c === "ss" ? "ဿ" : romanToMyanmar[c]))
      .join("");
  }
  const cluster = base + subs + med;
  if (vowel === undefined) return prefix + cluster + "်";
  if (vowel in dependentVowels)
    return prefix + cluster + dependentVowels[vowel];
  // Tall ါ (ေါ with ေ) or short ာ (ော), by context. The table follows the printed Sixth Synod
  // books (docs/aa-form.md); VRI's generated text differs, so it is not the reference.
  const stack = base + subs.replaceAll("္", "");
  const tall =
    (!subs && !med && TALL_PLAIN.includes(base)) ||
    (!subs && TALL_MEDIAL.includes(base + med)) ||
    (!med && !prefix && TALL_STACKS.includes(stack)) ||
    (!med && !!prefix && !subs && TALL_KINZI.includes(base));
  return prefix + cluster + (vowel === "o" ? "ေ" : "") + (tall ? "ါ" : "ာ");
}
