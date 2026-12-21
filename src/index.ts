/** Scripts this package will handle. The first release covers IAST and Myanmar only. */
export const SCRIPTS = ["iast", "mymr"] as const;

/** A script identifier. `mymr` matches the folder name VRI uses for its Myanmar-script Tipiṭaka files. */
export type Script = (typeof SCRIPTS)[number];
