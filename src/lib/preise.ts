import type { Kategorie } from "@/lib/marke";

/* ---------------------------------------------------------------------------
   Preise

   Nur die drei Beispielpreise der Vorschau. Keiner ist freigegeben; solange
   der Status "unapproved_demo" ist, steht überall "Beispielpreis". Einkaufs-
   preise und Kalkulation gehören nicht in diesen Code — er wird im Browser
   ausgeliefert.
--------------------------------------------------------------------------- */

export interface Preisstand {
  kategorie: Kategorie;
  brutto: number;
  status: "unapproved_demo" | "approved";
  revision: number;
}

export const PREISE: Preisstand[] = [
  { kategorie: "kompakt", brutto: 9999, status: "unapproved_demo", revision: 1 },
  { kategorie: "komfort", brutto: 13999, status: "unapproved_demo", revision: 1 },
  { kategorie: "premium", brutto: 18999, status: "unapproved_demo", revision: 1 },
];

export function preisVon(kategorie: Kategorie): number {
  return PREISE.find((p) => p.kategorie === kategorie)?.brutto ?? 0;
}

/** Preise erst nach Freigabe ohne Beispiel-Hinweis zeigen */
export const PREISE_FREIGEGEBEN =
  process.env.NEXT_PUBLIC_PREISE_FREIGEGEBEN === "1" && PREISE.every((p) => p.status === "approved");

export function euro(n: number): string {
  return `${n.toLocaleString("de-DE")} €`;
}

export function preiszeile(preis: number): string {
  return PREISE_FREIGEGEBEN ? `ab ${euro(preis)}` : `Beispielpreis ab ${euro(preis)}`;
}
