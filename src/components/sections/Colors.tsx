"use client";

import { useRef, type CSSProperties } from "react";

import { useBag } from "@/components/shop/BagProvider";
import { Arrow } from "@/components/ui/Icons";
import { Cut } from "@/components/ui/Img";
import { byId } from "@/data/products";
import { formatBRL } from "@/data/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { clamp } from "@/lib/motion";

const COLORS = [
  { id: "offwhite", sw: "#fffaf2", name: "Off-white", bg: "#b7a797", ink: "#fffaf2" },
  { id: "laranja", sw: "#e0620f", name: "Tangerina", bg: "#f3b173", ink: "#4a1c05" },
  { id: "vermelho-bufante", sw: "#c9101c", name: "Vermelho", bg: "#ecc3ae", ink: "#a5060f" },
  { id: "pink-lateral", sw: "#ec1c86", name: "Pink", bg: "#f4bccb", ink: "#a10a55" },
  { id: "lilas", sw: "#b678d6", name: "Lavanda", bg: "#d9c8e6", ink: "#54306f" },
  { id: "marinho", sw: "#343a68", name: "Marinho", bg: "#8f97b8", ink: "#141833" },
  { id: "verde", sw: "#12a06f", name: "Esmeralda", bg: "#0d4f39", ink: "#c9efdb", dark: true },
];
const N = COLORS.length;

/**
 * Um índice contínuo comanda tudo: fundo e tinta interpolam entre vizinhas,
 * a lista de nomes gira e cada look entra por uma cortina de baixo.
 */
export function Colors() {
  const root = useRef<HTMLElement>(null);
  const { setView } = useBag();
  const now = useRef(0);

  useGSAP(
    () => {
      const el = root.current!;
      const shots = gsap.utils.toArray<HTMLElement>(".co__shot", el);
      const names = gsap.utils.toArray<HTMLElement>(".co__wheel li", el);
      const wheel = el.querySelector<HTMLElement>(".co__wheel")!;
      const dots = gsap.utils.toArray<HTMLElement>(".co__dots button", el);
      const label = el.querySelector<HTMLElement>(".co__label")!;
      const bg = gsap.utils.interpolate(COLORS.map((c) => c.bg));
      const ink = gsap.utils.interpolate(COLORS.map((c) => c.ink));
      let last = -1;

      const render = (f: number) => {
        el.style.setProperty("--bg", bg(f / (N - 1)));
        el.style.setProperty("--ink2", ink(f / (N - 1)));
        shots.forEach((s, i) => {
          const enter = clamp(i - f, 0, 1);
          const leave = clamp(f - i, 0, 1);
          const off = enter >= 1 || leave >= 1;
          s.style.visibility = off ? "hidden" : "visible";
          if (off) return;
          s.style.clipPath = `inset(${enter * 100}% -40% 0 -40%)`;
          s.style.opacity = String(1 - leave);
          s.style.transform = `translateY(${enter * 14 - leave * 5}%) rotate(${enter * 6 - leave * 5}deg) scale(${1 - leave * 0.1})`;
        });
        names.forEach((n, i) => (n.style.opacity = String(clamp(1 - Math.abs(i - f) * 0.78, 0.1, 1))));
        wheel.style.transform = `translateY(calc(${-f} * var(--rowh)))`;
        const a = Math.round(f);
        if (a !== last) {
          last = now.current = a;
          dots.forEach((d, i) => d.setAttribute("aria-current", String(i === a)));
          const p = byId(COLORS[a].id);
          label.textContent = `${p.name}, ${formatBRL(p.price)}`;
        }
      };
      render(0);

      const header = document.querySelector<HTMLElement>(".hd");
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          /* patamares: cada cor descansa um pouco antes de virar a próxima */
          const raw = self.progress * (N - 1);
          const i = Math.floor(raw);
          const t = clamp((raw - i - 0.2) / 0.6, 0, 1);
          const f = Math.min(N - 1, i + t * t * (3 - 2 * t));
          render(f);
          const tone = COLORS[Math.round(f)].dark ? "dark" : "light";
          el.dataset.tone = tone;
          if (header && self.isActive) header.dataset.tone = tone;
        },
      });
    },
    { scope: root },
  );

  const goTo = (i: number) => {
    const el = root.current!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((el.offsetHeight - window.innerHeight) * i) / (N - 1), behavior: "smooth" });
  };

  return (
    <section className="co" id="cores" ref={root} data-tone="light" style={{ "--n": N } as CSSProperties} aria-label="A coleção por cor">
      <div className="co__pin">
        <p className="co__lead">Sete cores para as festas de dezembro.</p>
        <div className="co__view" aria-hidden>
          <ol className="co__wheel">{COLORS.map((c) => <li key={c.id}>{c.name}</li>)}</ol>
        </div>
        <div className="co__stage">
          {COLORS.map((c, i) => <Cut key={c.id} id={c.id} className="co__shot" alt={`${byId(c.id).name} na cor ${c.name}`} style={{ zIndex: i }} />)}
        </div>
        <div className="co__foot">
          <ul className="co__dots">
            {COLORS.map((c, i) => (
              <li key={c.id}><button onClick={() => goTo(i)} aria-label={c.name} style={{ "--c": c.sw } as CSSProperties} /></li>
            ))}
          </ul>
          <button className="link" onClick={(e) => setView({ id: COLORS[now.current].id, source: e.currentTarget })}>
            <span className="co__label" suppressHydrationWarning /> <Arrow width={18} height={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
