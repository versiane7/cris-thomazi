"use client";

import { useRef } from "react";

import { ArrowUp, Whats } from "@/components/ui/Icons";
import { Photo } from "@/components/ui/Img";
import { SITE, waLink } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { DESKTOP_QUERY, MOBILE_QUERY } from "@/lib/motion";

const TEXT = "A Cris Thomazi é uma boutique de Arinos, no noroeste de Minas. Aqui a roupa sai da arara, vai para o corpo e só então vira foto. Sem estúdio e sem truque: é a loja, a luz da porta e quem veste.";
const SHOTS = [
  { id: "listrado", cap: "Longo listrado, na porta da loja", speed: -0.1 },
  { id: "saia-jeans", cap: "Saia jeans longa com bolsa de mão", speed: 0.08 },
  { id: "lenco", cap: "Blusa lenço de um ombro só", speed: -0.16 },
];

/** As palavras abrem como cortina e a foto cresce até virar a tela. */
export function Marca() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ mobile: MOBILE_QUERY, desktop: DESKTOP_QUERY, reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
        const { mobile, reduce } = ctx.conditions as Record<string, boolean>;
        if (reduce) {
          gsap.set(".mc__word", { autoAlpha: 0 });
          return;
        }
        const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".mc__zoom", start: "top top", end: "bottom bottom", scrub: 0.7 } });
        tl.to({}, { duration: 1 }, 0)
          .fromTo(".mc__card", { clipPath: mobile ? "inset(31% 20% 31% 20%)" : "inset(18% 38% 18% 38%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power2.inOut" }, 0.02)
          .fromTo(".mc__card img", mobile ? { scale: 1.2, yPercent: 26 } : { scale: 1.35, yPercent: 10 }, { scale: 1, yPercent: 0, duration: 0.6, ease: "power1.out" }, 0)
          .to(".mc__word--l", mobile ? { yPercent: -240, duration: 0.45 } : { xPercent: -110, duration: 0.5 }, 0.02)
          .to(".mc__word--r", mobile ? { yPercent: 240, duration: 0.45 } : { xPercent: 110, duration: 0.5 }, 0.02)
          .to(".mc__word", { autoAlpha: 0, duration: 0.14 }, 0.36)
          .fromTo(".mc__scrim", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.45)
          .fromTo(".mc__in > *", { y: 70, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.18, stagger: 0.05, ease: "power2.out" }, 0.6);

        gsap.fromTo(".mc__text .w", { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".mc__text", start: "top 82%", end: "bottom 55%", scrub: 0.6 } });
        gsap.utils.toArray<HTMLElement>(".mc__shot").forEach((s) => {
          const st = { trigger: s, start: "top 88%", once: true };
          gsap.fromTo(s.querySelector(".mc__frame"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", scrollTrigger: st });
          gsap.fromTo(s.querySelector("img"), { scale: 1.35 }, { scale: 1.04, duration: 1.9, ease: "expo.out", scrollTrigger: st });
          gsap.to(s, { yPercent: Number(s.dataset.speed) * 100, ease: "none", scrollTrigger: { trigger: ".mc__grid", start: "top bottom", end: "bottom top", scrub: true } });
        });
      }, root);
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="mc" id="marca" ref={root} aria-label="Sobre a marca">
      <div className="mc__zoom" data-tone="light">
        <div className="mc__pin">
          <div className="mc__card">
            <picture>
              <source media="(min-aspect-ratio: 1/1)" srcSet="/images/loja/marca-wide.webp" />
              <Photo id="marca" alt="Modelo na Cris Thomazi Boutique, com o letreiro da loja ao fundo" />
            </picture>
            <div className="mc__scrim" />
          </div>
          <p className="mc__word mc__word--l" aria-hidden>Cris</p>
          <p className="mc__word mc__word--r" aria-hidden>Thomazi</p>
          <div className="mc__in">
            <h2 className="title">De Arinos<br />para o Brasil</h2>
            <p>Quatro marcas na arara, entre elas Colcci e Calvin Klein, e envio para qualquer estado.</p>
            <div className="mc__act">
              <a className="btn btn--light" href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer">Visitar a loja <ArrowUp /></a>
              <a className="link" href={waLink()} target="_blank" rel="noopener noreferrer"><Whats /> {SITE.phoneLabel}</a>
            </div>
          </div>
        </div>
      </div>
      <div className="mc__body" data-tone="light">
        <p className="mc__text">{TEXT.split(" ").map((w, i) => <span className="w" key={i}>{w} </span>)}</p>
        <div className="mc__grid">
          {SHOTS.map((s) => (
            <figure className="mc__shot" key={s.id} data-speed={s.speed}>
              <div className="mc__frame"><Photo id={s.id} alt={s.cap} /></div>
              <figcaption>{s.cap}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
