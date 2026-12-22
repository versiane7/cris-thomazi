"use client";

import { useRef } from "react";

import { SITE } from "@/data/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const ROWS = [SITE.brands, ["Enviamos para todo o Brasil", "Arinos, Minas Gerais", "Atendimento no WhatsApp"]];

/** Duas fitas cruzadas; a velocidade da rolagem empurra e inverte as duas. */
export function Ticker() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const rows = gsap.utils.toArray<HTMLElement>(".tk__track", root.current).map((el, i) => ({
        el, x: 0, dir: i ? 1 : -1, w: 0, set: gsap.quickSetter(el, "x", "px"), skew: gsap.quickSetter(el, "skewX", "deg"),
      }));
      const measure = () => rows.forEach((r) => (r.w = (r.el.firstElementChild as HTMLElement).offsetWidth));
      measure();
      let boost = 0, sk = 0, on = false;
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (s) => (on = s.isActive),
        onRefresh: measure,
        onUpdate: (s) => {
          const v = s.getVelocity();
          boost = gsap.utils.clamp(-14, 14, v / 160);
          if (Math.abs(v) > 40) rows.forEach((r, i) => (r.dir = (v > 0 ? -1 : 1) * (i ? -1 : 1)));
        },
      });
      const tick = (_: number, dt: number) => {
        if (!on) return;
        boost *= 0.93;
        sk += (gsap.utils.clamp(-8, 8, boost * 0.7) - sk) * 0.12;
        rows.forEach((r, i) => {
          if (!r.w) return;
          r.x = gsap.utils.wrap(-r.w, 0, r.x + (r.dir * (1.1 + Math.abs(boost)) * dt) / 16.67);
          r.set(r.x);
          r.skew(i ? -sk : sk);
        });
      };
      gsap.ticker.add(tick);
      return () => gsap.ticker.remove(tick);
    },
    { scope: root },
  );
  return (
    <div className="tk" ref={root} data-tone="light">
      {ROWS.map((r, i) => (
        <div className={`tk__row tk__row--${i}`} key={i}>
          <div className="tk__track">
            {[0, 1].map((g) => (
              <div className="tk__group" key={g} aria-hidden={g === 1}>
                {[0, 1].flatMap((k) => r.map((t) => <span key={k + t} aria-hidden={k === 1}>{t}</span>))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
