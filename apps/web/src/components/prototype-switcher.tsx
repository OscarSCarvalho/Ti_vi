"use client";

// Barra flutuante para alternar variantes de protótipos via ?variant=. Nunca aparece em produção.

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";

export type PrototypeVariant = { key: string; name: string };

export function PrototypeSwitcher({ variants, children }: { variants: PrototypeVariant[]; children?: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = variants.findIndex((v) => v.key === params.get("variant"));
  const index = current === -1 ? 0 : current;

  useEffect(() => {
    const go = (delta: number) => {
      const next = new URLSearchParams(params);
      next.set("variant", variants[(index + delta + variants.length) % variants.length].key);
      router.replace(`${pathname}?${next}`, { scroll: false });
    };
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, params, pathname, router, variants]);

  if (process.env.NODE_ENV === "production") return null;

  const link = (delta: number) => {
    const next = new URLSearchParams(params);
    next.set("variant", variants[(index + delta + variants.length) % variants.length].key);
    return () => router.replace(`${pathname}?${next}`, { scroll: false });
  };
  const v = variants[index];

  return (
    <div className="fixed bottom-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full bg-yellow-300 px-2 py-1.5 font-mono text-xs text-black shadow-lg ring-2 ring-black">
      <button onClick={link(-1)} className="rounded-full px-2 py-1 hover:bg-black/10" aria-label="Variante anterior">
        ←
      </button>
      <span className="whitespace-nowrap px-1 font-semibold">
        {v.key} ({v.name})
      </span>
      <button onClick={link(1)} className="rounded-full px-2 py-1 hover:bg-black/10" aria-label="Próxima variante">
        →
      </button>
      {children}
    </div>
  );
}
