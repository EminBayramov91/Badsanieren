import { positionen, type Modell } from "@/lib/katalog";

/* ---------------------------------------------------------------------------
   Erste Einschätzung zum Raum

   Geprüft wird nur, was aus den Angaben wirklich folgt: Würde die
   Ausstattung schon an den Maßen scheitern? Drei Ergebnisse, nie eine
   Zusage. Läuft im Browser und noch einmal auf dem Server.
--------------------------------------------------------------------------- */

export interface Raum {
  laenge: string;
  breite: string;
  hoehe: string;
  /** "nein" = Schrägen, Winkel oder Nischen */
  rechteckig: "ja" | "nein";
  tuer: "" | "aussen" | "innen";
}

export const RAUM_LEER: Raum = { laenge: "", breite: "", hoehe: "", rechteckig: "ja", tuer: "" };

export interface Einschaetzung {
  art: "plausibel" | "offen" | "konflikt";
  flaeche: number | null;
  gruende: string[];
}

/* Planungswerte nach den üblichen Abständen im Bad. RADEX bestätigt sie vor
   der Veröffentlichung — bis dahin gilt das Ergebnis nur als erster Hinweis. */
export const REGELN = {
  status: "pending_radex_approval",
  revision: 1,
  /** freie Fläche vor Waschtisch, WC und Duscheinstieg */
  vorne_mm: 750,
  /** Abstand zur Wand oder zum nächsten Objekt */
  seite_mm: 200,
  /** Wandöffnung einer Badtür mit Zarge, zugleich Schwenkbereich */
  tuer_mm: 900,
  /** ab dieser Abweichung von der Referenzfläche muss ein Mensch planen */
  flaeche_min: 0.6,
  flaeche_max: 1.5,
} as const;

/** "3,20", "3.2 m" oder "320 cm" → Meter; null bei leer, NaN bei ungültig */
export function meter(text: string): number | null {
  const roh = text.trim().toLowerCase();
  if (!roh) return null;
  const treffer = roh.match(/^(\d{1,4}(?:[.,]\d{1,3})?)\s*(m|cm)?$/);
  if (!treffer) return NaN;
  const zahl = Number(treffer[1].replace(",", "."));
  /* "320" ohne Einheit kann nur Zentimeter meinen */
  return treffer[2] === "cm" || (!treffer[2] && zahl >= 50) ? zahl / 100 : zahl;
}

export type Raumfeld = "laenge" | "breite" | "hoehe";

export function pruefeRaum(r: Raum): Partial<Record<Raumfeld, string>> {
  const fehler: Partial<Record<Raumfeld, string>> = {};
  const seite = (feld: "laenge" | "breite") => {
    const m = meter(r[feld]);
    if (m !== null && !(m >= 0.8 && m <= 12)) fehler[feld] = "Bitte in Metern angeben, zum Beispiel 3,20.";
  };
  seite("laenge");
  seite("breite");
  const h = meter(r.hoehe);
  if (h !== null && !(h >= 1.8 && h <= 5)) fehler.hoehe = "Bitte in Metern angeben, zum Beispiel 2,50.";
  return fehler;
}

export function flaeche(r: Raum): number | null {
  const l = meter(r.laenge);
  const b = meter(r.breite);
  if (!l || !b || r.rechteckig !== "ja" || Object.keys(pruefeRaum(r)).length) return null;
  return l * b;
}

export function zahl(n: number, stellen = 1): string {
  return n.toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
}

export function groesseAus(genau: number): string {
  /* so gerundet, wie die Fläche angezeigt wird: 3,20 × 2,20 m sind 7,0 m² */
  const m2 = Math.round(genau * 10) / 10;
  if (m2 <= 4) return "Bis 4 m²";
  if (m2 <= 7) return "4–7 m²";
  if (m2 <= 10) return "7–10 m²";
  return "Über 10 m²";
}

/** Was Platz an einer Wand braucht. Fehlt ein Maß, gibt es keine Aussage. */
const STELLT_AUF = ["vanity", "wc", "tray_or_drain", "storage"];

export function schaetzeEin(r: Raum, m: Modell): Einschaetzung {
  const m2 = flaeche(r);
  const l = meter(r.laenge);
  const b = meter(r.breite);
  if (r.rechteckig === "nein") {
    return { art: "offen", flaeche: null, gruende: ["Bei Schrägen, Winkeln oder Nischen planen wir anhand einer Skizze oder direkt vor Ort."] };
  }
  if (m2 === null || !l || !b) {
    return { art: "offen", flaeche: null, gruende: ["Für eine erste Einschätzung brauchen wir Länge und Breite des Raums."] };
  }

  const stehend = positionen(m).filter((p) => STELLT_AUF.includes(p.produkt.category));
  const objekte = stehend.flatMap((p) =>
    p.produkt.width_mm !== null && p.produkt.depth_mm !== null
      ? [{ name: p.produkt.label, w: p.produkt.width_mm / 1000, t: p.produkt.depth_mm / 1000, dusche: p.produkt.category === "tray_or_drain" }]
      : [],
  );
  if (!objekte.length || objekte.length < stehend.length) {
    return { art: "offen", flaeche: m2, gruende: ["Für dieses Modellbad liegen uns noch nicht alle bestätigten Maße vor."] };
  }

  const vorne = REGELN.vorne_mm / 1000;
  const seite = REGELN.seite_mm / 1000;
  const tuer = REGELN.tuer_mm / 1000;
  const kurz = Math.min(l, b);
  const lang = Math.max(l, b);
  const passt = (o: { w: number; t: number }) => (o.w <= kurz && o.t + vorne <= lang) || (o.w <= lang && o.t + vorne <= kurz);

  const konflikte: string[] = [];
  for (const o of objekte) {
    if (!passt(o)) konflikte.push(`${o.name}: mit freier Fläche davor passt das Maß nicht in den Raum.`);
  }
  /* Was nur an die kurzen Wände passt, muss sich diese beiden teilen */
  const nurKurz = objekte.filter((o) => o.t + vorne > kurz);
  if (nurKurz.reduce((s, o) => s + o.w + seite, 0) > 2 * kurz) konflikte.push(`Der Raum ist mit ${zahl(kurz, 2)} m zu schmal für diese Ausstattung.`);

  const wand = 2 * (l + b) - tuer;
  const bedarf = objekte.reduce((s, o) => s + (o.dusche ? o.w + o.t + seite : o.w + 2 * seite), 0);
  if (bedarf > wand) konflikte.push("Die Wandlänge reicht für alle Teile nicht aus.");

  const boden = objekte.reduce((s, o) => s + o.w * o.t, 0) + vorne * vorne + (r.tuer === "innen" ? tuer * tuer : 0);
  if (boden > m2) konflikte.push("Die Grundfläche reicht für alle Teile nicht aus.");

  if (konflikte.length) return { art: "konflikt", flaeche: m2, gruende: konflikte };

  const offen: string[] = [];
  const anteil = m2 / m.reference_area_m2;
  if (anteil < REGELN.flaeche_min) offen.push(`Ihr Raum ist deutlich kleiner als das Modellbad mit etwa ${zahl(m.reference_area_m2, 0)} m².`);
  if (anteil > REGELN.flaeche_max) offen.push(`Ihr Raum ist deutlich größer als das Modellbad mit etwa ${zahl(m.reference_area_m2, 0)} m².`);
  for (const o of nurKurz) offen.push(`${o.name}: Das passt nur an der kurzen Wand. Die Lage von Tür und Fenster entscheidet.`);
  if (!r.tuer) offen.push("Es fehlt noch, ob die Tür nach innen oder außen öffnet.");
  if (offen.length) return { art: "offen", flaeche: m2, gruende: offen };

  return { art: "plausibel", flaeche: m2, gruende: ["Nach Ihren Maßen spricht nichts gegen diese Ausstattung. Fenster, Anschlüsse und Leitungen prüfen wir vor Ort."] };
}

export const ERGEBNIS: Record<Einschaetzung["art"], string> = {
  plausibel: "Könnte passen",
  offen: "Noch offen",
  konflikt: "Passt so voraussichtlich nicht",
};
