import { describe, expect, test } from "bun:test";

import { CALACA_TOKENS } from "../src/tokens.ts";
import { fluid, fluidTypescale } from "../src/typescale.ts";

describe("fluid typescale", () => {
  test("fluid() generates a CSS clamp() expression across the default viewport range", () => {
    const expr = fluid(1.5, 2.5);
    expect(expr).toMatch(/^clamp\(1\.5rem, [0-9.-]+rem \+ [0-9.]+vw, 2\.5rem\)$/);
  });

  test("fluid() returns a static rem value when min and max are equal", () => {
    expect(fluid(1, 1)).toBe("1rem");
  });

  test("fluid() supports custom viewport ranges", () => {
    const expr = fluid(1, 2, 400, 1200);
    expect(expr).toContain("clamp(1rem");
    expect(expr).toContain("2rem)");
  });

  test("fluidTypescale() returns valid Calaca tokens only", () => {
    const tokens = fluidTypescale();
    const known = new Set(CALACA_TOKENS);
    for (const token of Object.keys(tokens)) {
      expect(known.has(token as any)).toBe(true);
    }
  });

  test("fluidTypescale() defines a full ascending type ramp", () => {
    const tokens = fluidTypescale();
    expect(tokens["--ca-type-xs"]).toBe("0.75rem");
    expect(tokens["--ca-type-sm"]).toBe("0.875rem");
    expect(tokens["--ca-type-base"]).toBe("1rem");
    expect(tokens["--ca-type-lg"]).toContain("clamp(1.125rem");
    expect(tokens["--ca-type-4xl"]).toContain("clamp(2.25rem");
    expect(tokens["--ca-type-9xl"]).toContain("clamp(6rem");
  });
});
