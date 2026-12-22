"use client";

import { useRef } from "react";

import { Insta } from "@/components/ui/Icons";
import { Photo } from "@/components/ui/Img";
import { Title } from "@/components/ui/Title";
import { SITE } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { MOBILE_QUERY, prefersReducedMotion } from "@/lib/motion";

const PHOTOS = ["vermelho-longo", "offwhite", "laranja", "polo", "pink-frente", "azul", "preto-recorte", "verde", "flor", "ocre"];
const STATS = [
  { v: SITE.followers, label: "pessoas acompanham no Instagram" },
  { v: SITE.posts, label: "publicações de looks e novidades" },
  { v: SITE.brands.length, label: "marcas na arara" },
];

/** Anel 3D de fotos que gira com a rolagem; as de trás escurecem. */
export function QuemUsa() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const el = root.current!;
      const ring = el.querySelector<HTMLElement>(".qu__ring")!;
      const cards = gsap.utils.toArray<HTMLElement>(".qu__card", el);
      const step = 360 / cards.length;
      const reduce = prefersReducedMotion();
      const layout = () => {
        const r = Math.round(cards[0].offsetWidth / 2 / Math.tan(Math.PI / cards.length)) + (window.matchMedia(MOBILE_QUERY).matches ? 18 : 44);
        cards.forEach((c, i) => (c.style.transform = `rotateY(${i * step}deg) translateZ(${r}px)`));
      };
      layout();
      window.addEventListener("resize", layout);
      const shade = () => {
        const rot = Number(gsap.getProperty(ring, "rotationY")) || 0;
        cards.forEach((c, i) => {
          const f = Math.cos(((i * step + rot) * Math.PI) / 180);
          c.style.setProperty("--shade", (0.78 * (1 - Math.max(0, f))).toFixed(3));
        });
      };
      shade();
      if (!reduce) {
        gsap
          .timeline({ defaults: { ease: "none" }, onUpdate: shade, scrollTrigger: { trigger: ".qu__stage", start: "top bottom", end: "bottom top", scrub: 0.8 } })
          .fromTo(ring, { rotationY: 60, rotationX: -14 }, { rotationY: -240, rotationX: -3 }, 0);
        el.querySelectorAll<HTMLElement>("[data-v]").forEach((n) => {
          const o = { v: 0 };
          gsap.to(o, { v: Number(n.dataset.v), duration: 2, ease: "power3.out", onUpdate: () => (n.textContent = Math.round(o.v).toLocaleString("pt-BR")), scrollTrigger: { trigger: n, start: "top 92%", once: true } });
        });
      }
      return () => window.removeEventListener("resize", layout);
    },
    { scope: root },
  );
  return (
    <section className="qu" id="quem-usa" ref={root} data-tone="dark" aria-label="Quem usa">
      <div className="qu__top">
        <Title lines={["Quem usa"]} className="title--xl" />
        <a className="btn btn--light" href={SITE.instagram} target="_blank" rel="noopener noreferrer"><Insta /> {SITE.handle}</a>
      </div>
      <div className="qu__stage" aria-hidden>
        <div className="qu__ring">{PHOTOS.map((p) => <div className="qu__card" key={p}><Photo id={p} /></div>)}</div>
      </div>
      <dl className="qu__stats">
        {STATS.map((s) => (
          <div key={s.label}><dt data-v={s.v}>{s.v.toLocaleString("pt-BR")}</dt><dd>{s.label}</dd></div>
        ))}
      </dl>
    </section>
  );
}
