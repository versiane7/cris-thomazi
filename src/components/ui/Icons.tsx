import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const S = ({ children, ...p }: P) => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    {children}
  </svg>
);

export const Arrow = (p: P) => <S {...p}><path d="M4 12h16m-6-6 6 6-6 6" /></S>;
export const ArrowUp = (p: P) => <S {...p}><path d="M7 17 17 7M8 7h9v9" /></S>;
export const Bag = (p: P) => <S {...p}><path d="M5.5 8.5h13l-1 11.5h-11z" /><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" /></S>;
export const Plus = (p: P) => <S {...p}><path d="M12 5v14M5 12h14" /></S>;
export const Close = (p: P) => <S {...p}><path d="m6 6 12 12M18 6 6 18" /></S>;
export const Grid = (p: P) => <S {...p}><path d="M5 4h5v16H5zM14 4h5v9h-5zM14 17h5v3h-5z" /></S>;
export const Insta = (p: P) => <S {...p}><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.6" /><path d="M16.6 7.4h.01" /></S>;
export const Whats = (p: P) => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.8-1.3A9.4 9.4 0 1 0 12 2.5Zm0 1.7a7.7 7.7 0 1 1-4 14.3l-.3-.2-2.8.8.8-2.8-.2-.3A7.7 7.7 0 0 1 12 4.200Zm-3.200 3.700c-.2 0-.5.1-.7.300-.3.300-.9.900-.9 2.100s.9 2.500 1 2.600c.1.200 1.800 2.800 4.400 3.800 2.200.9 2.600.7 3.100.7.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.1-.3-.2-.5-.300l-1.700-.8c-.2-.1-.4-.1-.6.100l-.8 1c-.1.200-.300.200-.5.100a6.300 6.300 0 0 1-3.100-2.700c-.200-.300 0-.400.100-.5l.6-.7c.1-.2.1-.300 0-.5l-.8-1.900c-.2-.5-.400-.500-.6-.500Z" />
  </svg>
);
