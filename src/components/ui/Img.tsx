import { cut, cutS } from "@/data/products";

type Props = Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> & { id: string; small?: boolean };

/** Modelo recortada. As imagens já saem em webp nos dois tamanhos usados. */
export function Cut({ id, small, alt = "", ...rest }: Props) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...(small ? cutS(id) : cut(id))} alt={alt} loading="lazy" decoding="async" draggable={false} {...rest} />;
}

/** Foto inteira, feita na loja. */
export function Photo({ id, alt = "", ...rest }: Props) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/images/loja/${id}.webp`} alt={alt} loading="lazy" decoding="async" draggable={false} {...rest} />;
}
