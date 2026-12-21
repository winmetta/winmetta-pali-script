import { describe, expect, it } from "vitest";
import { SCRIPTS } from "../src/index.js";

describe("scripts", () => {
  it("lists the first release's scripts", () => {
    expect(SCRIPTS).toEqual(["iast", "mymr"]);
  });
});
