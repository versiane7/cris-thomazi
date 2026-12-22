/** Utilitários de movimento compartilhados. */

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isFinePointer(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export const MOBILE_QUERY = "(max-width: 900px)";
export const DESKTOP_QUERY = "(min-width: 901px)";

export const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Normaliza `p` dentro da janela [a, b], com clamp nas bordas. */
export function progressWindow(p: number, a: number, b: number) {
  if (p <= a) return 0;
  if (p >= b) return 1;
  return (p - a) / (b - a);
}

/** Curva S (derivada zero nas pontas). */
export const smoothstep = (t: number) => t * t * (3 - 2 * t);
