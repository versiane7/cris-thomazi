"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

import { useBag } from "@/components/shop/BagProvider";
import { ArrowUp, Whats } from "@/components/ui/Icons";
import { Cut } from "@/components/ui/Img";
import { Title } from "@/components/ui/Title";
import { buyLink, CATEGORIES, PRODUCTS, type Category, type Product } from "@/data/products";
import { formatBRL, waLink } from "@/data/site";
import { Flip, gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { isFinePointer, prefersReducedMotion } from "@/lib/motion";

type Filter = Category | "tudo";

function Card({ p, hidden }: { p: Product; hidden: boolean }) {
  const media = useRef<HTMLButtonElement>(null);
  const { setView } = useBag();

  useEffect(() => {
    const el = media.current;
    if (!el || !isFinePointer()) return;
    const img = el.querySelector("img");
    const rx = gsap.quickTo(img, "rotationX", { duration: 0.7 }), ry = gsap.quickTo(img, "rotationY", { duration: 0.7 }), x = gsap.quickTo(img, "x", { duration: 0.7 });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      ry(nx * 16);
      rx(-ny * 7);
      x(nx * 16);
      el.style.setProperty("--gx", `${(nx + 0.5) * 100}%`);
      el.style.setProperty("--gy", `${(ny + 0.5) * 100}%`);
    };
    const out = () => { rx(0); ry(0); x(0); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", out);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", out);
    };
  }, []);

  return (
    <article className={`pc${p.wide ? " is-wide" : ""}${hidden ? " is-off" : ""}`} data-flip-id={p.id}>
      <button className="pc__media" ref={media} style={{ "--bg": p.bg } as CSSProperties} onClick={() => setView({ id: p.id, source: media.current })} data-cursor="Ver" aria-label={`Ver ${p.name}`}>
        {p.wide && <span className="pc__word" aria-hidden>{p.name.split(" ").pop()}</span>}
        <Cut id={p.id} small={!p.wide} alt={p.name} />
      </button>
      <div className="pc__row">
        <h3>{p.name}</h3>
        <p>{formatBRL(p.price)}</p>
      </div>
      <a className="pc__buy" href={buyLink(p)} target="_blank" rel="noopener noreferrer" aria-label={`Comprar ${p.name} no WhatsApp`}>
        <Whats width={17} height={17} /> <span>Comprar<i> no WhatsApp</i></span>
      </a>
    </article>
  );
}

export function Vitrine() {
  const root = useRef<HTMLElement>(null);
  const state = useRef<Flip.FlipState | null>(null);
  const entrance = useRef<ScrollTrigger[]>([]);
  const [filter, setFilter] = useState<Filter>("tudo");

  const change = (f: Filter) => {
    if (f === filter) return;
    const cards = root.current!.querySelectorAll<HTMLElement>(".pc");
    if (!prefersReducedMotion()) {
      /* quem ainda não entrou na tela aparece já, para o Flip medir certo */
      entrance.current.forEach((t) => t.kill());
      entrance.current = [];
      gsap.killTweensOf(cards);
      gsap.set(cards, { clearProps: "transform,opacity,visibility" });
      state.current = Flip.getState(cards);
    }
    setFilter(f);
  };

  useLayoutEffect(() => {
    const s = state.current;
    state.current = null;
    if (!s) {
      ScrollTrigger.refresh();
      return;
    }
    Flip.from(s, {
      duration: 0.8,
      ease: "silk",
      absolute: true,
      stagger: 0.02,
      simple: true,
      onEnter: (e) => gsap.fromTo(e, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.7, delay: 0.12, ease: "silk" }),
      onLeave: (e) => gsap.to(e, { autoAlpha: 0, scale: 0.9, duration: 0.35 }),
      onComplete: () => {
        gsap.set(root.current!.querySelectorAll(".pc"), { clearProps: "transform,opacity,visibility" });
        ScrollTrigger.refresh();
      },
    });
  }, [filter]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const cards = gsap.utils.toArray<HTMLElement>(".pc", root.current);
      gsap.set(cards, { y: 80, autoAlpha: 0 });
      entrance.current = ScrollTrigger.batch(cards, {
        start: "top 94%",
        once: true,
        onEnter: (b) => gsap.to(b, { y: 0, autoAlpha: 1, stagger: 0.09, duration: 1.1, ease: "silk", overwrite: true }),
      });
    },
    { scope: root },
  );

  return (
    <section className="vt" id="vitrine" ref={root} data-tone="light" aria-label="Vitrine">
      <header className="vt__head">
        <Title lines={["Vitrine"]} className="title--xl" />
        <p>Toque na peça para ver de perto e escolher o tamanho. A compra termina numa conversa com a loja, pelo WhatsApp.</p>
      </header>
      <div className="vt__tabs" role="group" aria-label="Filtrar peças">
        {[{ id: "tudo" as Filter, label: "Tudo" }, ...CATEGORIES].map((c) => (
          <button key={c.id} aria-pressed={filter === c.id} onClick={() => change(c.id)}>{c.label}</button>
        ))}
      </div>
      <div className="vt__grid">
        {PRODUCTS.map((p) => <Card key={p.id} p={p} hidden={filter !== "tudo" && p.category !== filter} />)}
        <a className="vt__more" href={waLink("Olá, Cris Thomazi! Procuro uma peça que não vi no site. Pode me ajudar?")} target="_blank" rel="noopener noreferrer">
          <span>Não achou? Conta pra gente o que procura.</span>
          <ArrowUp width={34} height={34} />
        </a>
      </div>
      <p className="vt__note">Nomes e preços ilustrativos. Valor, tamanho e disponibilidade são confirmados no atendimento.</p>
    </section>
  );
}
