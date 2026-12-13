import Image from "next/image";

import type { Bild } from "@/lib/inhalt";

/* Kleine Bausteine ohne Zustand — auf dem Server wie im Berater nutzbar */

export const TUERKIS =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-tuerkis px-6 text-[1.02rem] font-semibold text-tinte transition-colors hover:bg-aqua focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-royal disabled:cursor-not-allowed disabled:opacity-50";

/** zweite Aktion auf hellem Grund */
export const KONTUR =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-royal px-5 font-semibold text-royal transition-colors hover:bg-eis focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-royal";

export function Pfeil({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 20 20">
      <path d="m7.5 4.5 5.5 5.5-5.5 5.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
    </svg>
  );
}

export function Haken({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 20 20">
      <path d="m5 10.4 3.2 3.2L15 6.6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" />
    </svg>
  );
}

export function Foto({ bild, sizes, className = "", zuerst = false }: { bild: Bild; sizes: string; className?: string; zuerst?: boolean }) {
  return (
    <Image
      alt={bild.alt}
      className={`object-cover ${className}`}
      fetchPriority={zuerst ? "high" : undefined}
      fill
      loading={zuerst ? "eager" : undefined}
      sizes={sizes}
      src={bild.src}
      style={bild.fokus ? { objectPosition: bild.fokus } : undefined}
    />
  );
}
