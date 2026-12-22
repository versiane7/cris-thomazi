import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ButtonFx, Cursor, MobileDock, Toast } from "@/components/layout/Overlays";
import { Colors } from "@/components/sections/Colors";
import { Croqui } from "@/components/sections/Croqui";
import { Hero } from "@/components/sections/Hero";
import { Lookbook } from "@/components/sections/Lookbook";
import { Marca } from "@/components/sections/Marca";
import { QuemUsa } from "@/components/sections/QuemUsa";
import { Ticker } from "@/components/sections/Ticker";
import { Vitrine } from "@/components/sections/Vitrine";
import { BagDrawer } from "@/components/shop/BagDrawer";
import { ProductModal } from "@/components/shop/ProductModal";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Lookbook />
        <Colors />
        <Croqui />
        <Vitrine />
        <Ticker />
        <Marca />
        <QuemUsa />
      </main>
      <Footer />
      <BagDrawer />
      <ProductModal />
      <Toast />
      <MobileDock />
      <Cursor />
      <ButtonFx />
    </>
  );
}
