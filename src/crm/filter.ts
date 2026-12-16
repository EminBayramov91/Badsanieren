import type { Ansicht } from "@/crm/anfragen";

/* Was in der Adresse steht: Ansicht und Suche. So bleibt die Auswahl beim
   Öffnen einer Anfrage und beim Zurückgehen erhalten. */
export interface Filter {
  ansicht: Ansicht;
  suche: string;
}

type Parameter = Record<string, string | string[] | undefined>;
const eins = (w: string | string[] | undefined) => (typeof w === "string" ? w : "").trim();

export function liesFilter(p: Parameter): Filter {
  const ansicht = eins(p.ansicht);
  return { ansicht: ansicht === "offen" || ansicht === "fertig" ? ansicht : "heute", suche: eins(p.suche).slice(0, 100) };
}

export function adresse(pfad: string, f: Filter, dazu: Record<string, string> = {}) {
  const q = new URLSearchParams();
  if (f.ansicht !== "heute") q.set("ansicht", f.ansicht);
  if (f.suche) q.set("suche", f.suche);
  for (const [k, w] of Object.entries(dazu)) q.set(k, w);
  return q.size ? `${pfad}?${q}` : pfad;
}
