"use client";

import { useEffect, useRef } from "react";

import { scrollToTarget } from "@/components/effects/SmoothScroll";
import { useBag } from "@/components/shop/BagProvider";
import { Bag, Grid, Whats } from "@/components/ui/Icons";
import { waLink } from "@/data/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { isFinePointer } from "@/lib/motion";

export function Toast() {
  const { toast, setOpen } = useBag();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!toast) return;
    const tl = gsap
      .timeline()
      .fromTo(ref.current, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: "back.out(1.6)" })
      .to(ref.current, { y: 30, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 3);
    return () => {
      tl.kill();
    };
  }, [toast]);
  return (
    <div className="toast" ref={ref} role="status">
      <span>{toast?.text}</span>
      <button onClick={() => setOpen(true)}>Ver sacola</button>
    </div>
  );
}

/** Barra de ações do celular: aparece depois da hero. */
export function MobileDock() {
  const ref = useRef<HTMLElement>(null);
  const { items, setOpen, registerTarget } = useBag();
  useGSAP(() => {
    gsap.set(ref.current, { yPercent: 170 });
    ScrollTrigger.create({
      trigger: "#lookbook",
      start: "top 60%",
      endTrigger: "#contato",
      end: "top 70%",
      onToggle: (s) => gsap.to(ref.current, { yPercent: s.isActive ? 0 : 170, duration: 0.6, ease: s.isActive ? "back.out(1.3)" : "power3.in" }),
    });
  });
  return (
    <nav className="dock" ref={ref} aria-label="Ações rápidas">
      <button onClick={() => scrollToTarget("#vitrine", 0)}>
        <Grid /> Vitrine
      </button>
      <a href={waLink()} target="_blank" rel="noopener noreferrer">
        <Whats /> WhatsApp
      </a>
      <button ref={registerTarget} onClick={() => setOpen(true)} aria-label={`Sacola, ${items.length} peças`}>
        <Bag /> Sacola {items.length > 0 && <b key={items.length}>{items.length}</b>}
      </button>
    </nav>
  );
}

/** Ponto + anel com inércia; mostra rótulos via data-cursor (só mouse). */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !isFinePointer()) return;
    const [dot, ring] = Array.from(el.children) as HTMLElement[];
    const to = (t: HTMLElement, p: string, d: number) => gsap.quickTo(t, p, { duration: d, ease: "power3.out" });
    const dx = to(dot, "x", 0.12), dy = to(dot, "y", 0.12), rx = to(ring, "x", 0.5), ry = to(ring, "y", 0.5);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      el.classList.add("is-on");
      const t = e.target as HTMLElement | null;
      const link = t?.closest("a, button");
      const label = t?.closest<HTMLElement>("[data-cursor]");
      // um botão dentro de uma área rotulada continua sendo um botão
      const labeled = label && (!link || link === label || !label.contains(link));
      el.classList.toggle("has-label", !!labeled);
      el.classList.toggle("is-link", !labeled && !!link);
      if (labeled) ring.firstElementChild!.textContent = label.dataset.cursor ?? "";
    };
    const leave = () => el.classList.remove("is-on");
    window.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <div className="cursor" ref={ref} aria-hidden>
      <span className="cursor__dot" />
      <span className="cursor__ring">
        <span />
      </span>
    </div>
  );
}

/** O preenchimento do botão nasce no ponto onde o cursor (ou dedo) entrou. */
export function ButtonFx() {
  useEffect(() => {
    const on = (e: PointerEvent) => {
      const b = (e.target as HTMLElement | null)?.closest<HTMLElement>(".btn");
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", `${e.clientX - r.left}px`);
      b.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointerover", on);
    return () => document.removeEventListener("pointerover", on);
  }, []);
  return null;
}
