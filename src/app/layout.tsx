import type { Metadata, Viewport } from "next";
import { Jost } from "next/font/google";

import { SmoothScroll } from "@/components/effects/SmoothScroll";
import { BagProvider } from "@/components/shop/BagProvider";

import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/hero.css";
import "@/styles/sections.css";
import "@/styles/shop.css";

/* O letreiro da loja é uma geométrica na linha da Futura; a Jost é a versão
   livre desse desenho e serve do logo gigante ao texto corrido. */
const jost = Jost({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], display: "swap", variable: "--font-jost" });

export const metadata: Metadata = {
  title: "Cris Thomazi Boutique | Moda feminina em Arinos, MG",
  description: "Lookbook de fim de ano e vitrine da Cris Thomazi Boutique, em Arinos, Minas Gerais. Escolha a peça e compre pelo WhatsApp. Envio para todo o Brasil.",
  openGraph: {
    title: "Cris Thomazi Boutique",
    description: "O lookbook de fim de ano da boutique de Arinos, MG.",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#e2b98a", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={jost.variable}>
      <body suppressHydrationWarning>
        <SmoothScroll />
        <BagProvider>{children}</BagProvider>
      </body>
    </html>
  );
}
