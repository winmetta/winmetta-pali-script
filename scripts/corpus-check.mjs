import { readFileSync, readdirSync } from "node:fs";
// Compare this package with the VRI Tipiṭaka: validate the Myanmar and Roman text, then convert
// each paragraph both ways and compare it with VRI's own other-script text (the tall or short aa
// is counted apart: VRI's Myanmar text does not follow the printed books there). Needs a local clone of
// https://github.com/VipassanaTech/tipitaka-xml with the `mymr` and `romn` folders (the text is
// licensed for non-commercial use: keep it outside this repository). Run `npm run build` first.
//   node scripts/corpus-check.mjs <path to tipitaka-xml> [file-name prefix]
import { validate, myanmarToIast, iastToMyanmar } from "../dist/index.js";
const root = process.argv[2];
if (!root) {
  console.error(
    "usage: node scripts/corpus-check.mjs <path to tipitaka-xml> [prefix]",
  );
  process.exit(2);
}
const dec = (f) =>
  new TextDecoder("utf-16le").decode(readFileSync(f)).replace(/^\uFEFF/, "");
const paras = (t) =>
  [...t.matchAll(/<p[ >][\s\S]*?<\/p>/g)].map((m) =>
    m[0]
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'"),
  );
const LET = "a-zāīūṅñṭḍṇḷṃ";
const words = (s) =>
  s
    .toLowerCase()
    .normalize("NFC")
    .replaceAll("ṁ", "ṃ")
    .split(new RegExp(`[^${LET}]+`))
    .filter(Boolean);
const only = process.argv[3];
const files = readdirSync(`${root}/mymr`).filter(
  (f) => f.endsWith(".xml") && (!only || f.startsWith(only)),
);
// VRI's tall/short aa differs from the printed books in some places, so that difference is only counted.
// The cluster (kinzi, consonant, stack, medials, ေ) that ends just before an aa sign.
const CLUSTER =
  /(?:င်္)?[\u1000-\u1021\u103f](?:\u1039[\u1000-\u1021\u103f])*[\u103b-\u103e]*\u1031?$/u;
// Contexts with no printed sample, or too few: the rule there is provisional (docs/aa-form.md).
const UNTESTED = /^(?:မ္ဓ|ယ္ဓ|ရ္ဓ|ဈ|ဇ္ဈ|ဏ္ဏ|ဋ္ဋ|ဍ္ဍ|င်္ချ|င)(?:ေ)?[ါာ]$/u;
const aa = (w) => w.replaceAll("ါ", "ာ");
const stat = {
  aaFormOnly: 0,
  files: 0,
  paras: 0,
  words: 0,
  mymrInvalidParas: 0,
  m2iMismatchWords: 0,
  i2mMismatchWords: 0,
  countMismatchParas: 0,
  romnInvalidParas: 0,
};
const aaCtx = new Map(),
  issueChars = new Map(),
  m2i = new Map(),
  i2m = new Map(),
  romnChars = new Map();
const bump = (m, k, ex) => {
  const e = m.get(k) ?? { n: 0, ex };
  e.n++;
  m.set(k, e);
};
for (const f of files) {
  let my, ro;
  try {
    my = paras(dec(`${root}/mymr/${f}`));
    ro = paras(dec(`${root}/romn/${f}`));
  } catch {
    continue;
  }
  stat.files++;
  if (my.length !== ro.length) {
    console.log("para count differs", f, my.length, ro.length);
    continue;
  }
  for (let i = 0; i < my.length; i++) {
    stat.paras++;
    const v = validate(my[i], "mymr");
    if (!v.valid) {
      stat.mymrInvalidParas++;
      for (const is of v.issues)
        bump(
          issueChars,
          `${is.code} U+${(is.char.codePointAt(0) ?? 0).toString(16)} ${is.char}`,
          `${f}#${i} ${my[i].slice(Math.max(0, is.index - 15), is.index + 15)}`,
        );
    }
    const r = validate(ro[i], "iast");
    if (!r.valid) {
      stat.romnInvalidParas++;
      for (const is of r.issues)
        bump(
          romnChars,
          `${is.code} ${is.char}`,
          `${f}#${i} ${ro[i].slice(Math.max(0, is.index - 15), is.index + 15)}`,
        );
    }
    const a = words(myanmarToIast(my[i], { strict: false })),
      b = words(ro[i]);
    if (a.length !== b.length) {
      stat.countMismatchParas++;
      bump(
        m2i,
        "WORDCOUNT",
        `${f}#${i} ${my[i].slice(0, 60)} | ${ro[i].slice(0, 60)}`,
      );
      continue;
    }
    const mw = my[i]
      .replace(/[^\u1000-\u103f]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    for (let k = 0; k < a.length; k++) {
      stat.words++;
      if (a[k] !== b[k]) {
        stat.m2iMismatchWords++;
        bump(m2i, `${a[k]} <> ${b[k]}`, `${f}#${i} ${my[i].slice(0, 50)}`);
      }
    }
    const rm = iastToMyanmar(ro[i], { strict: false })
      .replace(/[^\u1000-\u103f ]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (rm.length === mw.length)
      for (let k = 0; k < rm.length; k++) {
        if (rm[k] !== mw[k]) {
          if (aa(rm[k]) === aa(mw[k])) {
            stat.aaFormOnly++;
            for (let j = 0; j < mw[k].length; j++)
              if (mw[k][j] !== rm[k][j]) {
                const ctx = mw[k].slice(0, j).match(CLUSTER)?.[0] ?? "?";
                bump(aaCtx, `${ctx}${rm[k][j]}`, `VRI ${mw[k][j]}  ${mw[k]}`);
              }
            continue;
          }
          stat.i2mMismatchWords++;
          bump(i2m, `${rm[k]} <> ${mw[k]}`, `${f}#${i}`);
        }
      }
    else {
      bump(i2m, "WORDCOUNT", `${f}#${i}`);
    }
  }
}
const top = (m, n = 40) =>
  [...m]
    .sort((x, y) => y[1].n - x[1].n)
    .slice(0, n)
    .map(([k, v]) => `${v.n}\t${k}\t${v.ex}`)
    .join("\n");
const out = `STATS ${JSON.stringify(stat, null, 1)}\n\nMYMR VALIDATE ISSUES (${issueChars.size} kinds)\n${top(issueChars)}\n\nROMN VALIDATE ISSUES\n${top(romnChars)}\n\nMYMR->IAST vs romn (${m2i.size} kinds)\n${top(m2i)}\n\nTALL/SHORT AA: our form differs from VRI, by context (* = no printed sample; ours then VRI)\n${[
  ...aaCtx,
]
  .sort((x, y) => y[1].n - x[1].n)
  .slice(0, 60)
  .map(([k, v]) => `${v.n}\t${UNTESTED.test(k) ? "*" : " "}${k}\t${v.ex}`)
  .join("\n")}\n\nIAST->MYMR vs mymr (${i2m.size} kinds)\n${top(i2m)}\n`;
console.log(out);
