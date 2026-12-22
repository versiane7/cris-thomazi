"use client";

import { useRef, type CSSProperties } from "react";

import { scrollToTarget } from "@/components/effects/SmoothScroll";
import { useBag } from "@/components/shop/BagProvider";
import { Arrow } from "@/components/ui/Icons";
import { Cut, Photo } from "@/components/ui/Img";
import { byId } from "@/data/products";
import { formatBRL } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

type Page =
  | { t: "photo"; id: string; cls: string; line: string }
  | { t: "cut"; id: string; word: string }
  | { t: "text"; text: string };

const PAGES: Page[] = [
  { t: "photo", id: "vermelho-fenda", cls: "is-tall", line: "A fenda só aparece quando você anda." },
  { t: "cut", id: "verde", word: "Esmeralda" },
  { t: "photo", id: "ondas", cls: "is-low", line: "Barra em ponta, sandália fina." },
  { t: "text", text: "Escolha a cor antes do vestido." },
  { t: "photo", id: "renda", cls: "is-tall", line: "Fechado em cima, renda embaixo." },
  { t: "cut", id: "vermelho-bufante", word: "Noel" },
  { t: "photo", id: "marinho", cls: "is-low", line: "Drapeado do busto à barra." },
  { t: "photo", id: "pink-lateral", cls: "is-tall", line: "O pink que chega antes de você." },
];

/** Revista deitada: a rolagem vertical folheia as páginas na horizontal. */
export function Lookbook() {
  const root = useRef<HTMLElement>(null);
  const { setView } = useBag();

  useGSAP(
    () => {
      const el = root.current!;
      if (prefersReducedMotion()) {
        el.classList.add("is-static");
        return;
      }
      const track = el.querySelector<HTMLElement>(".lb__track")!;
      const frames = gsap.utils.toArray<HTMLElement>(".lb__frame", el);
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const setH = () => (el.style.height = `${dist() + window.innerHeight}px`);
      setH();
      const skew = gsap.quickTo(frames, "skewX", { duration: 0.5, ease: "power3.out" });
      const settle = gsap.delayedCall(0.12, () => skew(0)).pause();

      const move = gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${dist()}`,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onRefreshInit: setH,
          onUpdate: (s) => {
            skew(gsap.utils.clamp(-5, 5, s.getVelocity() / -420));
            settle.restart(true);
          },
        },
      });
      gsap.fromTo(".lb__bar i", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: () => `+=${dist()}`, scrub: 0.8 } });

      /* dentro do trilho, cada página tem o próprio relógio horizontal */
      const across = (t: Element) => ({ trigger: t, containerAnimation: move, start: "left right", end: "right left", scrub: true });
      gsap.utils.toArray<HTMLElement>(".lb__frame img", el).forEach((i) => gsap.fromTo(i, { xPercent: -9 }, { xPercent: 9, ease: "none", scrollTrigger: across(i.parentElement!) }));
      gsap.utils.toArray<HTMLElement>(".lb__cut", el).forEach((p) => {
        gsap.fromTo(p.querySelector(".lb__word"), { xPercent: 14 }, { xPercent: -14, ease: "none", scrollTrigger: across(p) });
        gsap.fromTo(p.querySelector("img"), { rotation: 3, y: 30 }, { rotation: -3, y: -10, ease: "none", scrollTrigger: across(p) });
      });
      gsap.utils.toArray<HTMLElement>(".lb__text .w", el).forEach((wd) =>
        gsap.fromTo(wd, { opacity: 0.12 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: wd, containerAnimation: move, start: "left 88%", end: "left 55%", scrub: true } }),
      );
      gsap.from(".lb__title .mask > span", { yPercent: 112, duration: 1.3, stagger: 0.1, ease: "silk", scrollTrigger: { trigger: el, start: "top 60%", once: true } });
    },
    { scope: root },
  );

  const open = (id: string) => (e: React.MouseEvent<HTMLElement>) => setView({ id, source: e.currentTarget });

  return (
    <section className="lb" id="lookbook" ref={root} data-tone="light" aria-label="Lookbook de fim de ano">
      <div className="lb__pin">
        <div className="lb__track">
          <header className="lb__cover">
            <h2 className="title lb__title" aria-label="Lookbook fim de ano">
              {["Look", "book"].map((l) => <span className="mask" key={l} aria-hidden><span>{l}</span></span>)}
            </h2>
            <p>Fim de ano 2026. Fotografado na loja, em Arinos.</p>
          </header>
          {PAGES.map((p, i) => {
            if (p.t === "text")
              return <p className="lb__text" key={i}>{p.text.split(" ").map((w, k) => <span className="w" key={k}>{w} </span>)}</p>;
            const item = byId(p.id);
            if (p.t === "cut")
              return (
                <button className="lb__cut" key={i} style={{ "--bg": item.bg, "--len": p.word.length } as CSSProperties} onClick={open(p.id)} data-cursor="Ver">
                  <span className="lb__word" aria-hidden>{p.word}</span>
                  <Cut id={p.id} alt={item.name} loading="eager" />
                  <span className="lb__cap"><b>{item.name}</b>{formatBRL(item.price)}</span>
                </button>
              );
            return (
              <button className={`lb__photo ${p.cls}`} key={i} onClick={open(p.id)} data-cursor="Ver">
                <span className="lb__frame"><Photo id={p.id} alt={item.name} loading="eager" /></span>
                <span className="lb__cap"><b>{item.name}</b>{p.line}</span>
              </button>
            );
          })}
          <div className="lb__end">
            <Title2 />
            <button className="btn btn--ink" onClick={() => scrollToTarget("#vitrine")}>Ir para a vitrine <Arrow /></button>
          </div>
        </div>
        <span className="lb__bar" aria-hidden><i /></span>
      </div>
    </section>
  );
}

const Title2 = () => <p className="title">Gostou?<br />Leva.</p>;
