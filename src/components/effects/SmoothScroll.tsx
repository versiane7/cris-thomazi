"use client";

import { useEffect } from "react";
import type Lenis from "lenis";

import { prefersReducedMotion } from "@/lib/motion";

/**
 * Rolagem suave (Lenis) no mesmo relógio do GSAP: um ticker só, então os
 * `scrub` não tremem. No toque o Lenis sai de cena e o celular usa a rolagem
 * nativa, que é a mais fluida.
 */
let instance: Lenis | null = null;

export function getLenis() {
  return instance;
}

/** Rola até um seletor/elemento respeitando o Lenis quando ativo. */
export function scrollToTarget(target: string | HTMLElement, offset = 0) {
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  if (instance) {
    instance.scrollTo(el, { offset, duration: 1.4 });
  } else {
    const y = el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }
}

export function lockScroll(lock: boolean) {
  if (instance) {
    if (lock) instance.stop();
    else instance.start();
  }
  document.documentElement.classList.toggle("is-locked", lock);
}

export function SmoothScroll() {
  useEffect(() => {
    /* as fontes mudam a altura dos textos: recalcula os gatilhos ao chegarem */
    document.fonts?.ready.then(() => import("@/lib/gsap").then(({ ScrollTrigger }) => ScrollTrigger.refresh()));
    if (prefersReducedMotion()) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const [{ default: LenisCtor }, { gsap, ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("@/lib/gsap"),
      ]);
      if (cancelled) return;

      const lenis = new LenisCtor({ duration: 1.15, anchors: true });
      instance = lenis;
      if (process.env.NODE_ENV !== "production") Object.assign(window, { lenis });
      if (document.documentElement.classList.contains("is-locked")) lenis.stop();

      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      cleanup = () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
        instance = null;
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return null;
}
