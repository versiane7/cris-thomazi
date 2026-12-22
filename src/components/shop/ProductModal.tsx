"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { lockScroll } from "@/components/effects/SmoothScroll";
import { useBag } from "@/components/shop/BagProvider";
import { Close, Plus, Whats } from "@/components/ui/Icons";
import { Cut } from "@/components/ui/Img";
import { buyLink, byId, SIZES } from "@/data/products";
import { formatBRL } from "@/data/site";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/** A peça sai do cartão clicado e cresce até o palco do modal. */
export function ProductModal() {
  const { view, setView, add } = useBag();
  const root = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState("M");
  const closing = useRef(false);
  const p = view ? byId(view.id) : null;

  const close = () => {
    if (closing.current || !root.current) return;
    closing.current = true;
    gsap.to(root.current, { autoAlpha: 0, duration: prefersReducedMotion() ? 0 : 0.35, onComplete: () => setView(null) });
  };

  useEffect(() => {
    const el = root.current;
    if (!view || !el) return;
    closing.current = false;
    lockScroll(true);
    const back = document.activeElement as HTMLElement | null;
    el.querySelector<HTMLElement>(".pm__close")?.focus({ preventScroll: true });
    const q = gsap.utils.selector(el);
    const tl = gsap.timeline();
    if (!prefersReducedMotion()) {
      tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
        .fromTo(q(".pm__stage"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.inOut" }, 0)
        .fromTo(q(".pm__word"), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: "silk" }, 0.4)
        .fromTo(q(".pm__info > *"), { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.06, ease: "silk" }, 0.35);
      const img = q(".pm__img")[0] as HTMLElement;
      const src = view.source?.querySelector("img")?.getBoundingClientRect();
      const r = img.getBoundingClientRect();
      if (src && src.height > 20 && r.height > 20)
        tl.fromTo(img, { x: src.left + src.width / 2 - r.left - r.width / 2, y: src.top + src.height / 2 - r.top - r.height / 2, scale: src.height / r.height }, { x: 0, y: 0, scale: 1, duration: 1, ease: "expo.inOut" }, 0);
      else tl.fromTo(img, { y: 120, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: "silk" }, 0.3);
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab") return;
      const f = Array.from(el.querySelectorAll<HTMLElement>("a, button"));
      const edge = e.shiftKey ? f[0] : f[f.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? f[f.length - 1] : f[0]).focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      tl.kill();
      lockScroll(false);
      back?.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  if (!p) return null;
  return (
    <div className="pm" ref={root} role="dialog" aria-modal="true" aria-label={p.name} data-lenis-prevent>
      <button className="pm__close" onClick={close} aria-label="Fechar"><Close width={28} height={28} /></button>
      <div className="pm__view">
        <div className="pm__stage" style={{ "--bg": p.bg, "--len": Math.max(6, p.name.split(" ").pop()!.length) } as CSSProperties}>
          <span className="pm__word" aria-hidden>{p.name.split(" ").pop()}</span>
        </div>
        <Cut id={p.id} className="pm__img" alt={p.name} loading="eager" />
      </div>
      <div className="pm__info">
        <h2 className="title">{p.name}</h2>
        <p className="pm__price">{formatBRL(p.price)}</p>
        <p>{p.text}</p>
        <div className="pm__sizes" role="radiogroup" aria-label="Tamanho">
          {SIZES.map((s) => <button key={s} role="radio" aria-checked={s === size} onClick={() => setSize(s)}>{s}</button>)}
        </div>
        <a className="btn btn--red btn--big" href={buyLink(p, size)} target="_blank" rel="noopener noreferrer"><Whats /> Comprar no WhatsApp</a>
        <button
          className="btn btn--line btn--big"
          onClick={() => {
            const view = root.current?.querySelector<HTMLElement>(".pm__view") ?? null;
            add({ id: p.id, size }, view);
            close();
          }}
        >
          <Plus /> Pôr na sacola
        </button>
        <p className="pm__note">Preço ilustrativo. A loja confirma valor e tamanhos disponíveis.</p>
      </div>
    </div>
  );
}
