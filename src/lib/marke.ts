/* ---------------------------------------------------------------------------
   Markenkonfiguration

   Alles, was eine Seite zu ihrer Marke macht. Katalog, Raumprüfung, Preise
   und Anfrageweg kennen keine Marke — eine weitere Marke bekommt eine eigene
   Konfiguration und nutzt dieselben Module.
--------------------------------------------------------------------------- */

export type Kategorie = "kompakt" | "komfort" | "premium";

export const MARKE = {
  id: "badsanieren",
  name: "BADSANIEREN",
  domain: "badsanieren.vercel.app",
  stadt: "Frankfurt am Main",
  betreiber: "RADEX Objektmanagement GmbH",
  telefon: "06074 960620",
  telefonLink: "tel:+496074960620",
  impressum: "https://www.radex-objektmanagement.de/impressum",
  datenschutz: "https://www.radex-objektmanagement.de/datenschutz",
  /** Stand der Datenschutzhinweise, auf den sich die Bestätigung bezieht */
  datenschutzStand: "Vorschau 12/2026",
  testziel: "info@radex-objektmanagement.de",
  testbetreff: "BADSANIEREN – TESTANFRAGE",
  /** welche Kategorien des gemeinsamen Katalogs diese Marke zeigt */
  kategorien: ["kompakt", "komfort", "premium"] as Kategorie[],
} as const;
