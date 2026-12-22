"use client";

import { useRef } from "react";

import { Logo } from "@/components/brand/Logo";
import { Insta, Whats } from "@/components/ui/Icons";
import { Title } from "@/components/ui/Title";
import { SITE, waLink } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".ft__mark span", { yPercent: 100, duration: 1.4, stagger: 0.07, ease: "expo.out", scrollTrigger: { trigger: ".ft__mark", start: "top 97%", once: true } });
    },
    { scope: ref },
  );
  return (
    <footer className="ft" id="contato" ref={ref} data-tone="light">
      <div className="ft__top">
        <Title lines={["Seu look", "está aqui"]} className="title--xl" />
        <a className="btn btn--ink btn--big" href={waLink()} target="_blank" rel="noopener noreferrer"><Whats /> Falar com a loja</a>
      </div>
      <div className="ft__row">
        <Logo />
        <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer">{SITE.city}</a>
        <a href={waLink()} target="_blank" rel="noopener noreferrer"><Whats /> {SITE.phoneLabel}</a>
        <a href={SITE.instagram} target="_blank" rel="noopener noreferrer"><Insta /> {SITE.handle}</a>
      </div>
      <p className="ft__mark" aria-hidden>{Array.from("THOMAZI").map((l, i) => <span key={i}>{l}</span>)}</p>
    </footer>
  );
}
