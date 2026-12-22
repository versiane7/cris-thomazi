"use client";

import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * A peça voa até a sacola: x e y com curvas independentes desenham a
 * parábola; a sacola dá um tranco e solta um anel ao receber.
 */
export function flyToBag(source: HTMLElement | null, target: HTMLElement | null, onArrive: () => void) {
  const img = source?.querySelector("img") ?? null;
  if (!img || !target || prefersReducedMotion()) {
    onArrive();
    return;
  }
  const r = img.getBoundingClientRect();
  const t = target.getBoundingClientRect();
  const clone = img.cloneNode(true) as HTMLElement;
  clone.removeAttribute("class");
  Object.assign(clone.style, {
    position: "fixed",
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    maxWidth: "none",
    objectFit: "contain",
    zIndex: "9999",
    pointerEvents: "none",
  });
  document.body.appendChild(clone);
  const dx = t.left + t.width / 2 - (r.left + r.width / 2);
  const dy = t.top + t.height / 2 - (r.top + r.height / 2);
  const D = 0.95;
  gsap
    .timeline({
      onComplete: () => {
        clone.remove();
        onArrive();
        gsap.fromTo(target, { scale: 1 }, { scale: 1.16, duration: 0.16, yoyo: true, repeat: 1, ease: "power2.out", overwrite: true });
        const ring = document.createElement("span");
        ring.className = "ripple";
        target.appendChild(ring);
        gsap.fromTo(ring, { scale: 0.6, opacity: 0.9 }, { scale: 2.2, opacity: 0, duration: 0.7, ease: "power2.out", onComplete: () => ring.remove() });
      },
    })
    .to(clone, { x: dx, duration: D, ease: "power1.inOut" }, 0)
    .to(clone, { y: -70, duration: D * 0.38, ease: "power2.out" }, 0)
    .to(clone, { y: dy, duration: D * 0.62, ease: "power2.in" }, D * 0.38)
    .to(clone, { scale: 0.06, rotation: 16, duration: D, ease: "power2.in" }, 0)
    .to(clone, { opacity: 0.3, duration: 0.2 }, D - 0.2);
}
