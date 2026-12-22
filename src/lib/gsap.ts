"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/** Ponto único de registro do GSAP: importe sempre daqui. */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, CustomEase, Observer, DrawSVGPlugin, useGSAP);

  /* chega andando, passa um fio do ponto e assenta: a parada na passarela */
  CustomEase.create("walk", "M0,0 C0.14,0.62 0.24,1.04 0.52,1.025 0.74,1.012 0.86,1 1,1");
  /* saída longa e macia */
  CustomEase.create("silk", "0.16,1,0.3,1");

  // a barra de endereço do celular aparecendo/sumindo não recalcula tudo
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.defaults({ ease: "power3.out" });

  if (process.env.NODE_ENV !== "production") Object.assign(window, { gsap, ScrollTrigger });
}

export { CustomEase, DrawSVGPlugin, Flip, gsap, Observer, ScrollTrigger, SplitText, useGSAP };
