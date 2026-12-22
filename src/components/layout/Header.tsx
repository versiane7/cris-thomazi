"use client";

import { useEffect, useRef, useState } from "react";

import { Logo } from "@/components/brand/Logo";
import { lockScroll, scrollToTarget } from "@/components/effects/SmoothScroll";
import { useBag } from "@/components/shop/BagProvider";
import { Bag, Close, Insta, Whats } from "@/components/ui/Icons";
import { NAV, SITE, waLink } from "@/data/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Texto que rola no hover: a cópia sobe por baixo. */
export function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  );
}

/**
 * Cada seção declara `data-tone`; quando passa por baixo do menu, ele troca
 * de tinta. Rolar para baixo recolhe, rolar para cima traz de volta.
 */
export function Header() {
  const root = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [open, setOpen] = useState(false);
  const { items, setOpen: openBag, registerTarget } = useBag();

  useGSAP(
    () => {
      const el = root.current!;
      document.querySelectorAll<HTMLElement>("[data-tone]").forEach((s) => {
        if (s === el) return;
        ScrollTrigger.create({
          trigger: s,
          start: "top 40px",
          end: "bottom 40px",
          onToggle: (self) => self.isActive && (el.dataset.tone = s.dataset.tone),
        });
      });
      /* evento nativo, não ScrollTrigger: durante o refresh ele leria 0 */
      let last = window.scrollY;
      const onScroll = () => {
        const y = window.scrollY;
        if (Math.abs(y - last) < 2) return;
        el.classList.toggle("is-hidden", y > last && y > 300);
        el.classList.toggle("is-solid", y > 300);
        last = y;
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      gsap.from(".hd > *", { y: -24, autoAlpha: 0, duration: 1, stagger: 0.07, ease: "silk", delay: 0.2 });
      return () => window.removeEventListener("scroll", onScroll);
    },
    { scope: root },
  );

  useGSAP(
    () => {
      tl.current = gsap
        .timeline({ paused: true })
        .set(menu.current, { visibility: "visible" })
        .fromTo(menu.current, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "expo.inOut" })
        .from(".menu__link > span", { yPercent: 115, duration: 0.9, stagger: 0.06, ease: "silk" }, 0.4)
        .from(".menu__img", { yPercent: 30, autoAlpha: 0, duration: 1.1, ease: "silk" }, 0.45)
        .from(".menu__foot > *", { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.06 }, 0.7);
    },
    { scope: menu },
  );

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    lockScroll(open);
    if (open) tl.current?.timeScale(1).play();
    else tl.current?.timeScale(1.7).reverse();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    setOpen(false);
    window.setTimeout(() => scrollToTarget(href, 0), open ? 420 : 0);
  };

  return (
    <>
      <header className="hd" ref={root} data-tone="light">
        <nav className="hd__nav" aria-label="Seções">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onClick={(e) => go(e, n.href)}>
              <Roll>{n.label}</Roll>
            </a>
          ))}
        </nav>
        <button className="hd__burger" onClick={() => setOpen(true)} aria-label="Abrir menu" aria-expanded={open}>
          <i />
          <i />
        </button>
        <a className="hd__logo" href="#inicio" onClick={(e) => go(e, "#inicio")} aria-label="Cris Thomazi Boutique, início">
          <Logo />
        </a>
        <div className="hd__tools">
          <a className="hd__wa" href={waLink()} target="_blank" rel="noopener noreferrer">
            <Whats width={18} height={18} /> <Roll>WhatsApp</Roll>
          </a>
          <button className="hd__bag" ref={registerTarget} onClick={() => openBag(true)} aria-label={`Abrir sacola, ${items.length} peças`}>
            <Bag />
            <b key={items.length}>{items.length}</b>
          </button>
        </div>
      </header>

      <div className="menu" ref={menu} role="dialog" aria-modal="true" aria-label="Menu" aria-hidden={!open} inert={!open}>
        <div className="menu__top">
          <Logo />
          <button onClick={() => setOpen(false)} aria-label="Fechar menu">
            <Close width={28} height={28} />
          </button>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="menu__img" src="/images/cut/ondas-s.webp" alt="" loading="lazy" />
        <nav className="menu__nav">
          {NAV.map((n) => (
            <a key={n.href} className="menu__link" href={n.href} onClick={(e) => go(e, n.href)}>
              <span>{n.label}</span>
            </a>
          ))}
        </nav>
        <div className="menu__foot">
          <a href={waLink()} target="_blank" rel="noopener noreferrer">
            <Whats /> {SITE.phoneLabel}
          </a>
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">
            <Insta /> {SITE.handle}
          </a>
        </div>
      </div>
    </>
  );
}
