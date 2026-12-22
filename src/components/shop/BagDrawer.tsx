"use client";

import { useEffect, useRef } from "react";

import { lockScroll, scrollToTarget } from "@/components/effects/SmoothScroll";
import { useBag } from "@/components/shop/BagProvider";
import { Close, Whats } from "@/components/ui/Icons";
import { Cut } from "@/components/ui/Img";
import { byId } from "@/data/products";
import { formatBRL, waLink } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";

export function BagDrawer() {
  const { items, open, setOpen, remove } = useBag();
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const first = useRef(true);
  const total = items.reduce((s, i) => s + byId(i.id).price, 0);

  useGSAP(
    () => {
      tl.current = gsap
        .timeline({ paused: true })
        .set(root.current, { visibility: "visible" })
        .fromTo(".bag__veil", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0)
        .fromTo(".bag__panel", { xPercent: 102 }, { xPercent: 0, duration: 0.75, ease: "expo.out" }, 0);
    },
    { scope: root },
  );

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    lockScroll(open);
    if (open) {
      tl.current?.timeScale(1).play();
      root.current?.querySelector<HTMLElement>(".bag__close")?.focus({ preventScroll: true });
    } else tl.current?.timeScale(1.8).reverse();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, setOpen]);

  const text = `Olá, Cris Thomazi! Quero comprar:\n${items.map((i) => `• *${byId(i.id).name}*, tamanho ${i.size} (${formatBRL(byId(i.id).price)})`).join("\n")}\nTotal: ${formatBRL(total)}. Está tudo disponível?`;

  return (
    <div className="bag" ref={root} role="dialog" aria-modal="true" aria-label="Sacola" inert={!open}>
      <div className="bag__veil" onClick={() => setOpen(false)} />
      <div className="bag__panel" data-lenis-prevent>
        <header><h2>Sacola</h2><button className="bag__close" onClick={() => setOpen(false)} aria-label="Fechar sacola"><Close width={26} height={26} /></button></header>
        {items.length === 0 ? (
          <div className="bag__empty">
            <p>Nada por aqui ainda. Escolha uma peça na vitrine e o tamanho.</p>
            <button className="btn btn--ink" onClick={() => { setOpen(false); window.setTimeout(() => scrollToTarget("#vitrine"), 350); }}>Ver a vitrine</button>
          </div>
        ) : (
          <>
            <ul>
              {items.map((i, n) => {
                const p = byId(i.id);
                return (
                  <li key={`${i.id}-${i.size}-${n}`}>
                    <span className="bag__img" style={{ background: p.bg }}><Cut id={p.id} small /></span>
                    <div><b>{p.name}</b><span>Tamanho {i.size}</span><span>{formatBRL(p.price)}</span></div>
                    <button onClick={() => remove(n)} aria-label={`Tirar ${p.name} da sacola`}>Tirar</button>
                  </li>
                );
              })}
            </ul>
            <footer>
              <p><span>Total ilustrativo</span><b>{formatBRL(total)}</b></p>
              <a className="btn btn--red" href={waLink(text)} target="_blank" rel="noopener noreferrer"><Whats /> Enviar pedido no WhatsApp</a>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
