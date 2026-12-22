import { formatBRL, waLink } from "@/data/site";
import dims from "@/data/images.json";

export type Category = "festa" | "vestidos" | "blusas";

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "festa", label: "Festa" },
  { id: "vestidos", label: "Vestidos" },
  { id: "blusas", label: "Blusas e jeans" },
];

export interface Product {
  id: string;
  name: string;
  price: number; // fictício: a loja confirma o valor no WhatsApp
  category: Category;
  text: string;
  /** cor do fundo do cartão */
  bg: string;
  /** cartão de destaque: ocupa duas colunas */
  wide?: boolean;
}

export const PRODUCTS: Product[] = [
  { id: "vermelho-fenda", name: "Vestido Rubra", price: 429.9, category: "festa", bg: "#e9b48c", wide: true, text: "Longo de um ombro só, drapeado na cintura e fenda que abre no passo." },
  { id: "verde", name: "Vestido Esmeralda", price: 389.9, category: "festa", bg: "#d8d3bd", text: "Reto no decote, assimétrico na barra. O verde faz o resto." },
  { id: "ondas", name: "Vestido Ondas", price: 319.9, category: "vestidos", bg: "#dfc79f", text: "Estampa em ondas de caramelo, alça fina e barra em ponta." },
  { id: "marinho", name: "Vestido Drapê Marinho", price: 359.9, category: "festa", bg: "#c9c6cf", text: "Drapeado lateral do busto à barra, midi e com alça fina." },
  { id: "azul", name: "Blusa Brisa", price: 219.9, category: "blusas", bg: "#dcc7b4", text: "Transparência leve, decote em V e barra em pontas para usar com jeans." },
  { id: "renda", name: "Longo Renda Noite", price: 459.9, category: "festa", bg: "#c98c74", text: "Preto inteiro, com a renda aparecendo do joelho para baixo." },
  { id: "pink-lateral", name: "Longo Pink", price: 399.9, category: "festa", bg: "#eac3bd", wide: true, text: "Canelado, justo no corpo e solto na barra, com cauda discreta." },
  { id: "laranja", name: "Vestido Tangerina", price: 349.9, category: "festa", bg: "#ecd2ae", text: "Um ombro só, midi e justo. Para quem gosta de chegar com cor." },
  { id: "offwhite", name: "Vestido Laise", price: 299.9, category: "vestidos", bg: "#b98a68", text: "Off-white curto com faixas vazadas e gola alta." },
  { id: "flor", name: "Vestido Peônia", price: 379.9, category: "vestidos", bg: "#d9bba4", text: "Terracota rodado, com uma única flor aplicada na saia." },
  { id: "lilas", name: "Vestido Lavanda", price: 329.9, category: "vestidos", bg: "#ded4e2", text: "Midi lilás com torção no decote e alça larga." },
  { id: "ocre", name: "Regata Ocre", price: 179.9, category: "blusas", bg: "#c7b79c", text: "Cetim ocre com renda marinho no decote e na barra." },
  { id: "vermelho-bufante", name: "Vestido Noel", price: 449.9, category: "festa", bg: "#e6cdb4", wide: true, text: "Curto, estruturado, com mangas bufantes caídas no ombro." },
  { id: "polo", name: "Vestido Polo Risca", price: 269.9, category: "vestidos", bg: "#d3c9bb", text: "Risca de giz, gola polo contrastante e zíper." },
  { id: "preto", name: "Tubinho Essencial", price: 289.9, category: "vestidos", bg: "#d8a184", text: "O preto de gola alta que resolve a semana inteira." },
  { id: "rosa-tweed", name: "Vestido Tweed Rosa", price: 309.9, category: "vestidos", bg: "#e8dcd6", text: "Texturizado, decote em V e fendinha na frente." },
];

export const SIZES = ["P", "M", "G", "GG"];

export const byId = (id: string) => PRODUCTS.find((p) => p.id === id)!;

const D = dims as Record<string, number[]>;
/** Recorte (fundo transparente): `cut` em alta, `cutS` leve para cartões. */
export const cut = (id: string) => ({ src: `/images/cut/${id}.webp`, width: D[id]?.[0] ?? 600, height: D[id]?.[1] ?? 1600 });
export const cutS = (id: string) => ({ ...cut(id), src: `/images/cut/${id}-s.webp` });

export const buyLink = (p: Product, size?: string) =>
  waLink(`Olá, Cris Thomazi! Quero comprar a peça *${p.name}*${size ? ` no tamanho ${size}` : ""} (${formatBRL(p.price)}). Está disponível?`);
