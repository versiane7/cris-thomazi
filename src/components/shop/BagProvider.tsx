"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { byId, PRODUCTS } from "@/data/products";
import { flyToBag } from "@/lib/flyToBag";

export interface BagItem {
  id: string;
  size: string;
}
interface Bag {
  items: BagItem[];
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (item: BagItem, source?: HTMLElement | null) => void;
  remove: (index: number) => void;
  registerTarget: (el: HTMLElement | null) => void;
  toast: { text: string; key: number } | null;
  view: { id: string; source: HTMLElement | null } | null;
  setView: (v: { id: string; source: HTMLElement | null } | null) => void;
}

const Ctx = createContext<Bag | null>(null);
const KEY = "cris-thomazi:sacola";

export function BagProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BagItem[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<Bag["toast"]>(null);
  const [view, setView] = useState<Bag["view"]>(null);
  const targets = useRef(new Set<HTMLElement>());
  const ready = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as BagItem[];
      // descarta peças que já saíram do catálogo
      if (Array.isArray(saved)) setItems(saved.filter((i) => PRODUCTS.some((p) => p.id === i.id)));
    } catch {
      /* armazenamento bloqueado: a sacola vive só nesta visita */
    }
    ready.current = true;
  }, []);

  useEffect(() => {
    if (!ready.current) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* idem */
    }
  }, [items]);

  const registerTarget = useCallback((el: HTMLElement | null) => {
    if (el) targets.current.add(el);
  }, []);

  const add = useCallback((item: BagItem, source?: HTMLElement | null) => {
    /* o alvo é o botão visível agora: cabeçalho no desktop, barra no celular */
    const target =
      [...targets.current].find((t) => {
        const r = t.getBoundingClientRect();
        return t.isConnected && r.width > 0 && r.top >= 0 && r.bottom <= window.innerHeight + 4;
      }) ?? null;
    flyToBag(source ?? null, target, () => {
      setItems((s) => [...s, item]);
      setToast({ text: `${byId(item.id).name} na sacola`, key: Date.now() });
    });
  }, []);

  const remove = useCallback((index: number) => setItems((s) => s.filter((_, i) => i !== index)), []);

  const value = useMemo(
    () => ({ items, open, setOpen, add, remove, registerTarget, toast, view, setView }),
    [items, open, add, remove, registerTarget, toast, view],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBag() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useBag precisa estar dentro de <BagProvider>.");
  return c;
}
