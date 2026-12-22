/** Dados da marca, tirados do Instagram @cristhomaziboutique em 21/12/2026. */
export const SITE = {
  name: "Cris Thomazi Boutique",
  handle: "@cristhomaziboutique",
  instagram: "https://www.instagram.com/cristhomaziboutique",
  city: "Arinos, Minas Gerais",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Cris+Thomazi+Boutique+Arinos+MG",
  /** [WHATSAPP] número da bio, com DDI + DDD. É o único lugar para trocar. */
  whatsapp: "5538997326440",
  phoneLabel: "(38) 9 9732-6440",
  followers: 9616,
  posts: 1759,
  brands: ["Colcci", "Calvin Klein", "Santa Lolla", "Acostamento"],
};

export const NAV = [
  { label: "Lookbook", href: "#lookbook" },
  { label: "Cores", href: "#cores" },
  { label: "Vitrine", href: "#vitrine" },
  { label: "A marca", href: "#marca" },
  { label: "Quem usa", href: "#quem-usa" },
];

export const waLink = (text = "Olá, Cris Thomazi! Vim pelo site e quero conhecer a coleção.") =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

export const formatBRL = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\u00a0/g, " ");
