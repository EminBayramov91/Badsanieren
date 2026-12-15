import modelldaten from "@/daten/modelle.json";
import produktdaten from "@/daten/produkte.json";
import { MARKE, type Kategorie } from "@/lib/marke";
import { preisVon } from "@/lib/preise";

/* ---------------------------------------------------------------------------
   Katalog: Produkte und Modellbäder

   Die Daten liegen in src/daten (Feldnamen wie in product_import_template.csv
   und model_template.json des Pakets). Unbekanntes bleibt null — es wird
   nichts geschätzt. Neue Modelle sind neue Einträge, kein neuer Code.
--------------------------------------------------------------------------- */

export interface Produkt {
  id: string;
  /** Artikelnummer des Herstellers; null = noch nicht ausgewählt */
  sku: string | null;
  manufacturer: string | null;
  product_name: string | null;
  category: string;
  /** Bezeichnung für Kunden, zum Beispiel "Waschtisch" */
  label: string;
  gruppe: "waschplatz" | "wc" | "dusche" | "waerme" | "zubehoer" | "flaechen" | "einbau";
  source_url: string | null;
  technical_sheet: string | null;
  image_url: string | null;
  rights_status: string;
  width_mm: number | null;
  depth_mm: number | null;
  height_mm: number | null;
  connection_specs: string | null;
  compatibility: string | null;
  availability: string | null;
  /** source_checked = Nummer und Maße auf der angegebenen Seite gelesen */
  verification_status: "source_checked" | "pending";
  checked_on: string | null;
}

export interface Modell {
  model_id: string;
  working_name: string;
  category: Kategorie;
  reference_area_m2: number;
  price_status: string;
  publication_status: "draft" | "preview" | "published";
  beschreibung: string;
  wasch: "Dusche" | "Badewanne" | "Beides";
  products: { product: string; quantity: number | null; unit: string }[];
  base_services: { name: string; quantity: number | null; unit: string | null; status: string }[];
  technical_addons: Record<"sanitary" | "electrical", { status: string; items: string[] }>;
  revision: number;
}

export interface Position {
  produkt: Produkt;
  menge: number | null;
  einheit: string;
}

const PRODUKTE = produktdaten as Produkt[];
const MODELLE = modelldaten as Modell[];

/* Entwürfe bleiben unsichtbar. "preview" zeigt ein Modell mit dem Hinweis,
   dass RADEX die Auswahl noch bestätigt. */
const sichtbar = MODELLE.filter(
  (m) => MARKE.kategorien.includes(m.category) && (m.publication_status === "published" || m.publication_status === "preview"),
);

export function modell(id: string): Modell | undefined {
  return sichtbar.find((m) => m.model_id === id);
}

export function modellPreis(m: Modell): number {
  return preisVon(m.category);
}

export function positionen(m: Modell): Position[] {
  return m.products.flatMap((p) => {
    const produkt = PRODUKTE.find((x) => x.id === p.product);
    return produkt ? [{ produkt, menge: p.quantity, einheit: p.unit }] : [];
  });
}

/** nur, was mit Quelle belegt ist */
export function belegte(m: Modell): Position[] {
  return positionen(m).filter((p) => p.produkt.verification_status === "source_checked");
}

export function offene(m: Modell): Position[] {
  return positionen(m).filter((p) => p.produkt.verification_status !== "source_checked");
}

/** höchstens sechs Vorschläge — eine Auswahl, kein Ausstellungsraum */
export function modelleFuer(wunsch: { kategorie: Kategorie | ""; wasch: string }): Modell[] {
  return sichtbar
    .filter((m) => m.category === wunsch.kategorie)
    .filter((m) => !wunsch.wasch || wunsch.wasch === "Noch offen" || m.wasch === wunsch.wasch)
    .slice(0, 6);
}

export function alleModelle(): Modell[] {
  return sichtbar;
}

/** "800 × 480 × 620 mm" — nur Werte, die vorliegen */
export function masse(p: Produkt): string {
  const teile = [
    p.width_mm !== null ? `B ${p.width_mm}` : "",
    p.depth_mm !== null ? `T ${p.depth_mm}` : "",
    p.height_mm !== null ? `H ${p.height_mm}` : "",
  ].filter(Boolean);
  return teile.length ? `${teile.join(" × ")} mm` : "";
}
