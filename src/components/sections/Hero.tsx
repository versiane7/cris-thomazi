"use client";

import { useRef, useState, type CSSProperties } from "react";

import { scrollToTarget } from "@/components/effects/SmoothScroll";
import { useBag } from "@/components/shop/BagProvider";
import { Arrow } from "@/components/ui/Icons";
import { Cut } from "@/components/ui/Img";
import { byId } from "@/data/products";
import { formatBRL } from "@/data/site";
import { gsap, Observer, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { isFinePointer, prefersReducedMotion, progressWindow, smoothstep } from "@/lib/motion";

const AUTOPLAY = 6.5;
const GHOSTS = [0.28, 0.14];
const THREADS = 30;

/** `rows`: a palavra inteira numa linha no desktop, empilhada no celular. */
const SLIDES = [
  { id: "vermelho-fenda", rows: ["THO", "MAZI"], g: ["#dcc394", "#f0a469", "#c96a58"], thread: "#ff5a4a" },
  { id: "verde", rows: ["VER", "DE"], g: ["#e4dcb4", "#a9c79a", "#3f8f6d"], thread: "#4fd39a" },
  { id: "pink-lateral", rows: ["PI", "NK"], g: ["#f3d9c4", "#f0a3a6", "#cf5a86"], thread: "#ff6fb0" },
  { id: "ondas", rows: ["ON", "DAS"], g: ["#efe0bd", "#e3b06c", "#a85f2b"], thread: "#f0a94f" },
];
const N = SLIDES.length;
const vars = (g: string[]) => ({ "--g1": g[0], "--g2": g[1], "--g3": g[2] }) as CSSProperties;

/**
 * Hero e "caimento" dividem o mesmo palco preso à tela. A modelo é uma só do
 * começo ao fim: desfila na hero, e a rolagem apaga a luz e a leva para o
 * meio dos fios, que saem do emaranhado e viram tecido.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const index = useRef(0);
  const goRef = useRef<(dir: number, to?: number) => void>(() => {});
  const [active, setActive] = useState(0);
  const { setView } = useBag();

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const reduce = prefersReducedMotion();
      const looks = q<HTMLElement>(".hero__look");
      const words = q<HTMLElement>(".hero__word");
      const infos = q<HTMLElement>(".hero__info");
      const bg = q<HTMLElement>(".hero__bg")[0];
      const wipe = q<HTMLElement>(".hero__wipe")[0];
      const bar = q<HTMLElement>(".hero__bar i")[0];
      const pin = q<HTMLElement>(".hero__pin")[0];

      [looks, words, infos].forEach((g) => g.forEach((n, i) => gsap.set(n, { autoAlpha: i ? 0 : 1 })));

      const paint = (node: HTMLElement, i: number) => Object.entries(vars(SLIDES[i].g)).forEach(([k, v]) => node.style.setProperty(k, String(v)));

      let timer: gsap.core.Tween | null = null;
      let current: gsap.core.Timeline | null = null;
      let onTop = true;
      const startTimer = () => {
        timer?.kill();
        timer = gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: AUTOPLAY, ease: "none", onComplete: () => goRef.current(1) });
        if (!onTop || document.hidden) timer.pause();
      };

      const W = () => window.innerWidth * 0.75 + 260;

      const walkIn = (i: number, dir: number, tl: gsap.core.Timeline, at: number) => {
        const walk = looks[i].querySelector(".hero__walk");
        const step = looks[i].querySelector(".hero__step");
        const ghosts = looks[i].querySelectorAll(".hero__ghost");
        tl.set([looks[i], words[i], infos[i]], { autoAlpha: 1 }, at)
          .fromTo(walk, { x: dir * W() }, { x: 0, duration: 1.7, ease: "walk" }, at)
          /* o balanço de cada passo, morrendo até a parada */
          .fromTo(step, { y: 0, rotation: 0 }, { keyframes: { y: [0, -14, 0, -10, 0, -5, 0], rotation: [0, 1.1, 0, -0.9, 0, 0.4, 0] }, duration: 1.5, ease: "none" }, at)
          .fromTo(looks[i].querySelector(".hero__shadow"), { scaleX: 0.3, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 1.1 }, at + 0.5)
          .fromTo(words[i].querySelectorAll(".ch > span"), { yPercent: 108 }, { yPercent: 0, duration: 1.2, stagger: 0.05, ease: "silk" }, at + 0.1)
          .fromTo(infos[i].children, { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.07 }, at + 0.55);
        ghosts.forEach((g, k) =>
          tl
            .fromTo(g, { x: dir * W(), opacity: GHOSTS[k] }, { x: 0, duration: 1.7, ease: "walk" }, at + 0.07 * (k + 1))
            .to(g, { opacity: 0, duration: 0.35 }, at + 0.8),
        );
      };

      goRef.current = (dir, to) => {
        const from = index.current;
        const next = to ?? (from + dir + N) % N;
        if (next === from || window.scrollY > 90) return;
        current?.progress(1);
        index.current = next;
        setActive(next);
        if (reduce) {
          [looks, words, infos].forEach((g) => g.forEach((n, i) => gsap.set(n, { autoAlpha: i === next ? 1 : 0 })));
          paint(bg, next);
          return;
        }
        paint(wipe, next);
        const r = pin.getBoundingClientRect();
        const cx = r.width / 2;
        const cy = r.height * 0.62;
        const rad = Math.hypot(Math.max(cx, r.width - cx), Math.max(cy, r.height - cy)) + 40;
        const tl = gsap.timeline();
        current = tl;
        tl.to(looks[from].querySelector(".hero__walk"), { x: -dir * W(), duration: 0.85, ease: "power3.in" }, 0)
          .to(looks[from].querySelector(".hero__shadow"), { opacity: 0, duration: 0.3 }, 0)
          .to(words[from].querySelectorAll(".ch > span"), { yPercent: -108, duration: 0.6, stagger: 0.03, ease: "power3.in" }, 0)
          .to(infos[from].children, { y: -14, autoAlpha: 0, duration: 0.35, stagger: 0.03 }, 0)
          .set([looks[from], words[from], infos[from]], { autoAlpha: 0 }, 0.88)
          .fromTo(wipe, { clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${rad}px at ${cx}px ${cy}px)`, duration: 1.3, ease: "expo.inOut" }, 0.2)
          .fromTo(q(".hero__rings i"), { scale: 0.15, opacity: 0.8 }, { scale: 3.6, opacity: 0, duration: 1.8, stagger: 0.16, ease: "power2.out" }, 0.4)
          .add(() => paint(bg, next), 1.52)
          .set(wipe, { clipPath: "circle(0px at 50% 50%)" }, 1.54);
        walkIn(next, dir, tl, 0.6);
        startTimer();
      };

      /* ── fios: emaranhado → tecido ── */
      const c = canvas.current!.getContext("2d")!;
      let w = 0, h = 0, calm = reduce ? 1 : 0, lit = 0;
      const size = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        w = pin.clientWidth;
        h = pin.clientHeight;
        canvas.current!.width = Math.round(w * dpr);
        canvas.current!.height = Math.round(h * dpr);
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      size();
      window.addEventListener("resize", size);
      const letters = q<HTMLElement>(".caim__raw span");
      const noise = (x: number, t: number) => Math.sin(x * 0.011 + t * 1.7) * 0.5 + Math.sin(x * 0.027 - t * 2.6) * 0.3 + Math.sin(x * 0.06 + t * 4.1) * 0.2;
      const draw = (t: number) => {
        if (lit < 0.01) return;
        c.clearRect(0, 0, w, h);
        const k = smoothstep(calm);
        const px = w < 700 ? 7 : 10;
        for (let j = 0; j < THREADS; j++) {
          const u = j / (THREADS - 1);
          c.beginPath();
          for (let x = -px; x <= w + px; x += px) {
            const s = x / w;
            const mess = h * 0.5 + noise(x + j * 173, t * 0.8 + j) * h * 0.24;
            /* dobra macia: a amplitude fecha e abre ao longo da largura */
            const fold = Math.sin(s * 5.2 + t * 0.35 + u * 1.5) * h * 0.09 + Math.sin(s * 2.3 - t * 0.22) * h * 0.08;
            const cloth = h * 0.52 + fold + (u - 0.5) * h * (0.3 + 0.3 * Math.sin(s * 3.4 + t * 0.25 + 0.6));
            const y = mess + (cloth - mess) * k;
            if (x < 0) c.moveTo(x, y);
            else c.lineTo(x, y);
          }
          c.globalAlpha = lit * (0.16 + 0.6 * k * (0.35 + 0.65 * Math.abs(Math.sin(u * 7))));
          c.strokeStyle = j % 5 === 0 || k > 0.4 ? SLIDES[index.current].thread : "#f4e6d6";
          c.lineWidth = j % 5 === 0 ? 1.8 : 1;
          c.stroke();
        }
        letters.forEach((l, i) => {
          l.style.transform = `translate(${noise(i * 50 + 300, t) * 5 * (1 - k)}px, ${noise(i * 80, t * 1.3) * 14 * (1 - k)}px)`;
        });
      };

      if (reduce) return () => window.removeEventListener("resize", size);
      gsap.ticker.add(draw);

      /* ── entrada ── */
      const intro = gsap.timeline();
      walkIn(0, 1, intro, 0.15);
      intro.from(q(".hero__ui"), { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08, ease: "silk" }, 1).add(startTimer, 1.4);

      /* ── rolagem ── */
      const small = () => window.innerWidth <= 900;
      const header = document.querySelector<HTMLElement>(".hd");
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const tone = self.progress > 0.17 ? "dark" : "light";
              el.dataset.tone = tone;
              if (header && self.isActive) header.dataset.tone = tone;
            },
          },
          onUpdate() {
            const p = this.progress();
            lit = progressWindow(p, 0.12, 0.34);
            calm = progressWindow(p, 0.38, 0.72);
          },
        })
        .to(q(".hero__copy"), { y: -90, autoAlpha: 0, duration: 0.14 }, 0)
        .to(q(".hero__words"), { scale: 1.5, autoAlpha: 0, duration: 0.24 }, 0)
        .to(q(".hero__night"), { opacity: 1, duration: 0.22 }, 0.06)
        .to(q(".hero__fig"), { rotation: -7, x: () => (small() ? 18 : window.innerWidth * 0.09), duration: 0.17, ease: "sine.out" }, 0)
        .to(q(".hero__fig"), { rotation: 0, x: 0, duration: 0.2, ease: "sine.inOut" }, 0.17)
        .to(q(".hero__fig"), { scale: () => (small() ? 0.92 : 1.06), duration: 0.6 }, 0.37)
        .fromTo(q(".caim__raw"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.24)
        .to(q(".caim__raw"), { autoAlpha: 0, filter: "blur(12px)", duration: 0.12 }, 0.52)
        .fromTo(q(".caim__done"), { autoAlpha: 0, y: 40, filter: "blur(12px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.14 }, 0.58)
        .fromTo(q(".caim__text"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.12, ease: "power2.out" }, 0.68)
        .to({}, { duration: 0.03 }, 0.97);

      ScrollTrigger.create({
        start: 0,
        end: 80,
        onToggle: (s) => {
          onTop = s.isActive || window.scrollY <= 80;
          if (onTop) timer?.resume();
          else timer?.pause();
        },
      });
      const vis = () => (document.hidden ? timer?.pause() : onTop && timer?.resume());
      document.addEventListener("visibilitychange", vis);

      /* um gesto, um look: o Observer dispara de novo a cada `tolerance` px */
      let swiped = false;
      const swipe = (dir: number) => {
        if (swiped) return;
        swiped = true;
        goRef.current(dir);
      };
      const obs = Observer.create({
        target: q(".hero__hit")[0],
        type: "touch,pointer",
        dragMinimum: 8,
        tolerance: 40,
        lockAxis: true,
        onPress: () => (swiped = false),
        onLeft: () => swipe(1),
        onRight: () => swipe(-1),
      });

      let move: ((e: PointerEvent) => void) | undefined;
      if (isFinePointer()) {
        const to = (s: string, p: string, d: number) => gsap.quickTo(q(s), p, { duration: d, ease: "power3.out" });
        const fx = to(".hero__par", "x", 1.2), fr = to(".hero__par", "rotationY", 1.2), wx = to(".hero__wpar", "x", 1.7), wy = to(".hero__wpar", "y", 1.7);
        move = (e) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          fx(nx * -28);
          fr(nx * 9);
          wx(nx * 46);
          wy((e.clientY / window.innerHeight - 0.5) * 18);
        };
        el.addEventListener("pointermove", move);
      }

      return () => {
        gsap.ticker.remove(draw);
        window.removeEventListener("resize", size);
        document.removeEventListener("visibilitychange", vis);
        if (move) el.removeEventListener("pointermove", move);
        obs.kill();
        timer?.kill();
      };
    },
    { scope: root },
  );

  const piece = byId(SLIDES[active].id);

  return (
    <section className="hero" id="inicio" ref={root} data-tone="light" aria-label="Coleção de fim de ano">
      <h1 className="sr-only">Cris Thomazi Boutique, moda feminina em Arinos, Minas Gerais</h1>
      <div className="hero__pin">
        <div className="hero__bg" style={vars(SLIDES[0].g)} />
        <div className="hero__bg hero__wipe" aria-hidden />
        <div className="hero__rings" aria-hidden><i /><i /><i /></div>
        <div className="hero__night" aria-hidden />
        <canvas ref={canvas} className="hero__threads" aria-hidden />

        <div className="hero__words" aria-hidden>
          <div className="hero__wpar">
            {SLIDES.map((s) => (
              <p className="hero__word" key={s.id} style={{ "--len": s.rows.join("").length, "--row": Math.max(...s.rows.map((r) => r.length)) } as CSSProperties}>
                {s.rows.map((r) => (
                  <span className="hero__row" key={r}>
                    {Array.from(r).map((ch, i) => (
                      <span className="ch" key={i}><span>{ch}</span></span>
                    ))}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>

        <div className="caim" aria-hidden>
          <p className="caim__raw">{Array.from("Tecido").map((l, i) => <span key={i}>{l}</span>)}</p>
          <p className="caim__done">Caimento</p>
        </div>

        <div className="hero__fig">
          <div className="hero__par">
            {SLIDES.map((s, i) => (
              <div className="hero__look" key={s.id} aria-hidden={i !== active}>
                <span className="hero__shadow" />
                {GHOSTS.map((_, k) => <Cut key={k} id={s.id} small className="hero__ghost" loading={i ? "lazy" : "eager"} />)}
                <div className="hero__walk">
                  <div className="hero__step">
                    <Cut id={s.id} alt={`Modelo com ${byId(s.id).name}`} loading="eager" fetchPriority={i ? "low" : "high"} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="hero__hit" />

        <div className="hero__copy">
          <p className="hero__tag hero__ui">Moda para<br />chegar e<br />ser vista.</p>
          <div className="hero__cta hero__ui">
            <button className="btn btn--ink" onClick={() => scrollToTarget("#vitrine")}>Ver a vitrine</button>
            <button className="link" onClick={() => scrollToTarget("#lookbook")}>Abrir o lookbook</button>
          </div>
          <div className="hero__side">
            {SLIDES.map((s, i) => {
              const p = byId(s.id);
              return (
                <button className="hero__info" key={s.id} aria-hidden={i !== active} tabIndex={i === active ? 0 : -1} onClick={(e) => setView({ id: p.id, source: e.currentTarget })}>
                  <span>{p.name}</span>
                  <b>{formatBRL(p.price)}</b>
                  <em>Ver a peça</em>
                </button>
              );
            })}
          </div>
          <div className="hero__pager hero__ui">
            <button onClick={() => goRef.current(-1)} aria-label="Look anterior"><Arrow style={{ transform: "scaleX(-1)" }} /></button>
            <span className="hero__bar" aria-hidden><i /></span>
            <button onClick={() => goRef.current(1)} aria-label="Próximo look"><Arrow /></button>
          </div>
          <p className="sr-only" aria-live="polite">{piece.name}</p>
        </div>

        <p className="caim__text">
          No cabide, tudo é tecido. No corpo, vira caimento. Por isso cada peça daqui é fotografada em quem veste, dentro da própria loja.
        </p>
      </div>
    </section>
  );
}
