/** Myanmar-script normalization: put the marks of each syllable in canonical Unicode order. */

const ranks: Record<string, number> = {
  "\u103b": 1,
  "\u103c": 2,
  "\u103d": 3,
  "\u103e": 4,
  "\u1031": 5,
  "\u102d": 6,
  "\u102e": 6,
  "\u102f": 7,
  "\u1030": 7,
  "\u1032": 8,
  "\u102b": 9,
  "\u102c": 9,
  "\u1036": 10,
  "\u1037": 11,
  "\u103a": 12,
  "\u1038": 13,
};

/** Reorder the marks of every Myanmar syllable into canonical order and return NFC text. */
export function canonicalizeMyanmar(text: string): string {
  let current = text
    .normalize("NFC")
    .replace(
      /\u1025(?=[\u102b\u102c\u1031\u1039\u103a\u103e]|\u1037\u103a)/g,
      "\u1009",
    );
  for (;;) {
    const swapped = current.replace(
      /([\u102b-\u1038\u103b-\u103e]+)((?:\u1039[\u1000-\u1021\u1050-\u1055])+)/g,
      "$2$1",
    );
    if (swapped === current) break;
    current = swapped;
  }
  return current
    .replace(
      /\u1004\u103a\u1039|([\u1000-\u102a\u103f\u104e\u1050-\u1055](?:\u1039[\u1000-\u1021\u1050-\u1055])*)([\u102b-\u1032\u1036-\u1038\u103a-\u103e]{2,})/g,
      (full: string, base: string | undefined, marks: string | undefined) => {
        if (base === undefined || marks === undefined) return full;
        const unique: string[] = [];
        for (const char of marks)
          if (!unique.includes(char) || char === "\u103a") unique.push(char);
        return (
          base +
          unique.sort((a, b) => (ranks[a] ?? 99) - (ranks[b] ?? 99)).join("")
        );
      },
    )
    .normalize("NFC");
}
