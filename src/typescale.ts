import type { CalacaToken } from "./tokens.ts";

/**
 * Generates a CSS clamp() expression that scales linearly between minRem and maxRem
 * across the specified viewport width range (defaults to 360px and 1280px).
 */
export function fluid(minRem: number, maxRem: number, minVwPx = 360, maxVwPx = 1280): string {
  if (minRem === maxRem) return `${minRem}rem`;
  const minVw = minVwPx / 16;
  const maxVw = maxVwPx / 16;
  const slope = (maxRem - minRem) / (maxVw - minVw);
  const intercept = minRem - slope * minVw;
  const slopeVw = +(slope * 100).toFixed(4);
  const interceptRem = +intercept.toFixed(4);
  return `clamp(${minRem}rem, ${interceptRem}rem + ${slopeVw}vw, ${maxRem}rem)`;
}

/**
 * Generates an ergonomic, responsive fluid typescale for Calaca skins.
 * Returns --ca-type-* tokens mapped to fluid clamp expressions.
 */
export function fluidTypescale(): Partial<Record<CalacaToken, string>> {
  return {
    "--ca-type-xs": "0.75rem",
    "--ca-type-sm": "0.875rem",
    "--ca-type-base": "1rem",
    "--ca-type-lg": fluid(1.125, 1.25),
    "--ca-type-xl": fluid(1.25, 1.5),
    "--ca-type-2xl": fluid(1.5, 2.0),
    "--ca-type-3xl": fluid(1.875, 2.75),
    "--ca-type-4xl": fluid(2.25, 3.5),
    "--ca-type-5xl": fluid(2.75, 4.25),
    "--ca-type-6xl": fluid(3.25, 5.0),
    "--ca-type-7xl": fluid(4.0, 6.0),
    "--ca-type-8xl": fluid(5.0, 7.5),
    "--ca-type-9xl": fluid(6.0, 9.0),
  };
}
