"use client";

import { useRef, useState } from "react";

import { Cut } from "@/components/ui/Img";
import { Whats } from "@/components/ui/Icons";
import { useBag } from "@/components/shop/BagProvider";
import { buyLink, byId } from "@/data/products";
import { formatBRL } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const ID = "vermelho-bufante";
/* posições relativas ao recorte da peça */
const NOTES = [
  { x: 0.55, y: 0.235, side: "r", title: "Ombro a ombro", text: "O decote reto deixa o colo livre. Dispensa colar." },
  { x: 0.1, y: 0.36, side: "l", title: "Manga bufante", text: "Volume caído no braço, longe do rosto." },
  { x: 0.52, y: 0.385, side: "r", title: "Cintura marcada", text: "O recorte segura o corpo e solta a saia." },
  { x: 0.24, y: 0.58, side: "l", title: "Saia curta", text: "Estruturada, com brilho de cetim." },
];
const A = 0.1, B = 0.8;

/** Uma linha desce o look: acima dela é foto, abaixo ainda é croqui. */
export function Croqui() {
  const root = useRef<HTMLElement>(null);
  const [cur, setCur] = useState(-1);
  const { setView } = useBag();
  const p = byId(ID);

  useGSAP(
    () => {
      const el = root.current!;
      const notes = gsap.utils.toArray<HTMLElement>(".cq__note", el);
      if (prefersReducedMotion()) {
        gsap.set(".cq__line", { autoAlpha: 0 });
        return;
      }
      const D = B - A;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          onUpdate: (s) => {
            const k = (s.progress - A) / D;
            let n = -1;
            NOTES.forEach((v, i) => k >= v.y && (n = i));
            setCur(n);
          },
        },
      });
      tl.to({}, { duration: 1 }, 0)
        .fromTo(".cq__fig", { scale: 1.12 }, { scale: 1, duration: B }, 0)
        .fromTo(".cq__line", { top: "0%" }, { top: "100%", duration: D }, A)
        .fromTo(".cq__line", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, A)
        .to(".cq__line", { autoAlpha: 0, duration: 0.03 }, B)
        .fromTo(".cq__photo", { clipPath: "inset(0% -10% 100% -10%)" }, { clipPath: "inset(0% -10% 0% -10%)", duration: D }, A)
        .fromTo(".cq__sketch", { clipPath: "inset(0% -10% 0% -10%)" }, { clipPath: "inset(100% -10% 0% -10%)", duration: D }, A)
        .fromTo(".cq__buy", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.08, ease: "power2.out" }, B + 0.04);
      notes.forEach((n, i) => {
        const at = A + NOTES[i].y * D;
        tl.from(n.querySelector("i"), { scale: 0, duration: 0.03, ease: "back.out(3)" }, at)
          .from(n.querySelector("s"), { scaleX: 0, duration: 0.05 }, at + 0.01)
          .from(n.querySelector("span"), { autoAlpha: 0, y: 18, duration: 0.05, ease: "power2.out" }, at + 0.04);
      });
      gsap.from(".cq__head .mask > span", { yPercent: 112, duration: 1.3, stagger: 0.1, ease: "silk", scrollTrigger: { trigger: el, start: "top 60%", once: true } });
    },
    { scope: root },
  );

  const c = NOTES[cur];
  return (
    <section className="cq" ref={root} data-tone="light" aria-label={`Detalhes do ${p.name}`}>
      <div className="cq__pin">
        <h2 className="title cq__head" aria-label="Do traço ao corpo">
          {["Do traço", "ao corpo"].map((l) => <span className="mask" key={l} aria-hidden><span>{l}</span></span>)}
        </h2>
        <div className="cq__fig">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cq__sketch" src="/images/cut/croqui.webp" alt="" aria-hidden loading="lazy" />
          <Cut id={ID} className="cq__photo" alt={`Modelo com ${p.name}`} />
          <span className="cq__line" aria-hidden />
          {NOTES.map((n) => (
            <div className={`cq__note is-${n.side}`} key={n.title} style={{ left: `${n.x * 100}%`, top: `${n.y * 100}%` }}>
              <i /><s /><span><b>{n.title}</b>{n.text}</span>
            </div>
          ))}
        </div>
        <div className="cq__mobile">
          <b>{c?.title ?? "Role devagar"}</b>
          <span>{c?.text ?? "A linha vermelha veste o desenho."}</span>
        </div>
        <div className="cq__buy">
          <button className="link" onClick={(e) => setView({ id: ID, source: e.currentTarget })}>{p.name}, {formatBRL(p.price)}</button>
          <a className="btn btn--red" href={buyLink(p)} target="_blank" rel="noopener noreferrer"><Whats /> Comprar no WhatsApp</a>
        </div>
      </div>
    </section>
  );
}
