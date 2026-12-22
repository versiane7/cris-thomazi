"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/** Título em linhas mascaradas: cada linha sobe de dentro do próprio corte. */
export function Title({ lines, className = "" }: { lines: string[]; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".mask > span", { yPercent: 112, rotation: 2.5, duration: 1.3, stagger: 0.1, ease: "silk", scrollTrigger: { trigger: ref.current, start: "top 86%", once: true } });
    },
    { scope: ref },
  );
  return (
    <h2 ref={ref} className={`title ${className}`} aria-label={lines.join(" ")}>
      {lines.map((l) => (
        <span className="mask" key={l} aria-hidden>
          <span>{l}</span>
        </span>
      ))}
    </h2>
  );
}
