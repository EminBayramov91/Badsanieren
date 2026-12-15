/* ---------------------------------------------------------------------------
   BADSANIEREN Frankfurt — Inhalte

   Texte aus index.html, CONTENT.md und SEO.md des Pakets, ohne die
   Verkaufsaussage zu verändern. Alle Preise sind Zielwerte aus
   packages.json ("status": "unapproved") und werden nur als Beispielpreis
   gezeigt, bis RADEX sie freigibt.

   Fotos: echte Aufnahmen aus RADEX-Projekten (keine KI-Bäder). Sie zeigen
   Bäder, die RADEX gebaut hat — nicht das jeweilige Paket selbst; daher
   der Hinweis "Beispielbild" an den Paketkarten.
--------------------------------------------------------------------------- */

import { MARKE, type Kategorie } from "@/lib/marke";
import { preisVon } from "@/lib/preise";

export const TELEFON = MARKE.telefon;
export const TELEFON_LINK = MARKE.telefonLink;

/** RADEX führt Impressum und Datenschutz; BADSANIEREN ist ein Angebot von RADEX */
export const IMPRESSUM = MARKE.impressum;
export const DATENSCHUTZ = MARKE.datenschutz;

/** der Live-Berater (ElevenLabs Agent), getrennt vom RADEX-Agenten */
export const LIVE_AGENT = process.env.NEXT_PUBLIC_LIVE_AGENT ?? "";

/** die Aufnahmen je Frage (public/ton/*.mp3) — erst zeigen, wenn sie da sind */
export const TON_DA = false;

export interface Bild {
  src: string;
  alt: string;
  fokus?: string;
}

export const BILDER = {
  hero: { src: "/bilder/bad/hero-walk-in-dusche-wanne.webp", alt: "Helles Bad mit bodengleicher Glasdusche, freistehender Wanne und Handtuchheizkörper unter der Dachschräge", fokus: "50% 60%" },
  kompakt: { src: "/bilder/bad/kompakt-dusche-waschtisch-wc.webp", alt: "Kompaktes Bad mit weißen Wandfliesen, grauem Boden, Waschbecken, Dusche und wandhängendem WC", fokus: "50% 55%" },
  komfort: { src: "/bilder/bad/komfort-waschtisch-spiegel.webp", alt: "Waschplatz mit Holz-Unterschrank, Hochschrank und beleuchtetem Spiegel", fokus: "50% 60%" },
  premium: { src: "/bilder/bad/premium-marmoroptik-wanne.webp", alt: "Großzügiges Bad mit Dusche in Marmoroptik, wandhängendem WC und freistehender Wanne", fokus: "50% 60%" },
  doppel: { src: "/bilder/bad/doppelwaschtisch.webp", alt: "Doppelwaschtisch mit großem Spiegel unter dem Fenster", fokus: "60% 55%" },
  wanne: { src: "/bilder/bad/badewanne-fenster.webp", alt: "Bad mit eingebauter Badewanne, gefliester Ablage und Fenster", fokus: "50% 60%" },
  dusche: { src: "/bilder/bad/dusche-marmoroptik.webp", alt: "Bodengleiche Dusche mit Wandfliesen in Marmoroptik und Regendusche", fokus: "50% 45%" },
  duschwanne: { src: "/bilder/bad/dusche-weiss-fliesen.webp", alt: "Dusche mit flacher Duschwanne, weißen Wandfliesen und wandhängendem WC", fokus: "50% 60%" },
  wc: { src: "/bilder/bad/wc-wandhaengend.webp", alt: "Wandhängendes WC mit Betätigungsplatte vor hellen Fliesen", fokus: "50% 60%" },
  fliesen: { src: "/bilder/bad/fliesen-dusche-nische.webp", alt: "Großformatige Wandfliesen mit Mosaikband und beleuchteter Nische in der Dusche", fokus: "50% 50%" },
  waschtisch: { src: "/bilder/bad/waschtisch-montiert.webp", alt: "Montierter Waschtisch mit Unterschrank, Spiegel und Hochschrank", fokus: "50% 55%" },
  warm: { src: "/bilder/bad/bad-warm-waschschale.webp", alt: "Bad mit Aufsatzwaschbecken, offenen Regalen und Badewanne", fokus: "50% 55%" },
  barrierefrei: { src: "/bilder/bad/barrierefreie-dusche.jpg", alt: "Bodengleiche Dusche mit Haltegriffen", fokus: "50% 50%" },
  armatur: { src: "/bilder/bad/armatur-nah.jpg", alt: "Waschtischarmatur in Nahaufnahme", fokus: "50% 50%" },
  rueckbau: { src: "/bilder/arbeit/rueckbau.webp", alt: "Bad nach dem Rückbau: alte Fliesen entfernt, Leitungen freigelegt", fokus: "50% 60%" },
  sanitaer: { src: "/bilder/arbeit/sanitaer.webp", alt: "Vorwandinstallation mit neuen Anschlüssen vor dem Fliesen", fokus: "50% 50%" },
  elektro: { src: "/bilder/arbeit/elektro.webp", alt: "Rohinstallation mit Wandschlitzen für neue Elektroleitungen", fokus: "50% 50%" },
  abdichtung: { src: "/bilder/arbeit/abdichtung.webp", alt: "Vorbereitete Wände im Nassbereich mit Anschlüssen vor der Abdichtung", fokus: "50% 50%" },
  fliesenarbeit: { src: "/bilder/arbeit/fliesen.webp", alt: "Frisch verlegte großformatige Wandfliesen im neuen Bad", fokus: "50% 50%" },
  montage: { src: "/bilder/arbeit/montage.webp", alt: "Fertig montierte Glasdusche mit Armatur und wandhängendem WC", fokus: "50% 50%" },
  frankfurt: { src: "/bilder/ort/frankfurt.jpg", alt: "Frankfurter Skyline am Main", fokus: "50% 50%" },
  berater: { src: "/bilder/berater.webp", alt: "Virtueller Berater – KI-gestütztes Beratermotiv" },
} satisfies Record<string, Bild>;

/* ------------------------------- Pakete ---------------------------------- */

export type PaketId = Kategorie;

export interface Paket {
  id: PaketId;
  name: string;
  claim: string;
  groesse: string;
  preis: number;
  ausstattung: string[];
  bild: Bild;
  knopf: string;
}

export const PAKETE: Paket[] = [
  {
    id: "kompakt",
    name: "Kompakt",
    claim: "Alles drin. Platz clever genutzt.",
    groesse: "bis 4 m²",
    preis: preisVon("kompakt"),
    ausstattung: ["Funktionale Sanitärausstattung", "Pflegeleichte Fliesen", "Kompakter Waschplatz", "Dusche und WC"],
    bild: BILDER.kompakt,
    knopf: "Kompaktbad auswählen",
  },
  {
    id: "komfort",
    name: "Komfort",
    claim: "Mehr Platz. Mehr Wohlgefühl.",
    groesse: "bis 7 m²",
    preis: preisVon("komfort"),
    ausstattung: ["Komfortable Duschausstattung", "Badmöbel mit mehr Stauraum", "Moderne Spiegellösung", "Erweiterte Materialauswahl"],
    bild: BILDER.komfort,
    knopf: "Komfortbad auswählen",
  },
  {
    id: "premium",
    name: "Premium",
    claim: "Besondere Ausstattung. Individuelles Design.",
    groesse: "bis 10 m²",
    preis: preisVon("premium"),
    ausstattung: ["Gehobene Sanitärausstattung", "Großzügige Waschplatzlösung", "Hochwertige Fliesenauswahl", "Individuelle Ausstattungsdetails"],
    bild: BILDER.premium,
    knopf: "Premiumbad auswählen",
  },
];

export const PREISHINWEIS =
  "Verbindlicher Gesamtpreis nach Aufmaß und technischer Prüfung. Alle erforderlichen und vereinbarten Leistungen werden im Gesamtangebot berücksichtigt. Änderungen werden vor Ausführung gesondert vereinbart.";

/* ------------------------------ Hero-Präsentation ------------------------- */

export const HEROSZENEN: { text: string; bild: Bild }[] = [
  { text: "So kann es aussehen.", bild: BILDER.hero },
  { text: "Altes Bad raus.", bild: BILDER.rueckbau },
  { text: "Neue Leitungen und Anschlüsse.", bild: BILDER.sanitaer },
  { text: "Ausstattung, die zu Ihnen passt.", bild: BILDER.warm },
  { text: "Neues Bad rein.", bild: BILDER.premium },
];

/* ------------------------- Technik hinter den Fliesen --------------------- */

export const TECHNIK: { id: string; titel: string; text: string; bild: Bild }[] = [
  {
    id: "Sanitärpaket",
    titel: "Sanitärpaket",
    text: "Zusätzliche Leitungs- und Installationsarbeiten nach Prüfung.",
    bild: BILDER.sanitaer,
  },
  {
    id: "Elektropaket",
    titel: "Elektropaket",
    text: "Zusätzliche Elektroarbeiten und Schutzmaßnahmen nach Prüfung.",
    bild: BILDER.elektro,
  },
];

/* ------------------------------ Gestaltungsvorschlag ---------------------- */

export const KI_HINWEIS =
  "KI-Gestaltungsvorschlag auf Grundlage Ihrer Angaben. Keine technische Ausführungsplanung, keine Garantie der Machbarkeit oder exakten Produktdarstellung.";

/* ------------------------------ Erweiterungen ----------------------------- */

export interface Extra {
  label: string;
  text: string;
  bild: Bild;
}

export const EXTRAS: Extra[] = [
  { label: "Bodengleiche Dusche", text: "Schwellenlos und leicht zu reinigen", bild: BILDER.dusche },
  { label: "Badewanne", text: "Wanne statt oder neben der Dusche", bild: BILDER.wanne },
  { label: "Doppelwaschplatz", text: "Mehr Platz am Morgen", bild: BILDER.doppel },
  { label: "Altersgerechter Komfort", text: "Haltegriffe, Bewegungsfläche, Sitzhöhe", bild: BILDER.barrierefrei },
];

/* -------------------------------- Leistungen ------------------------------ */

export const LEISTUNGEN: { titel: string; text: string; bild: Bild }[] = [
  { titel: "Rückbau & Entsorgung", text: "Das alte Badezimmer fachgerecht zurückbauen.", bild: BILDER.rueckbau },
  { titel: "Sanitärinstallation", text: "Erforderliche Leitungen und Anschlüsse.", bild: BILDER.sanitaer },
  { titel: "Elektroinstallation", text: "Licht, Anschlüsse und Schutzmaßnahmen.", bild: BILDER.elektro },
  { titel: "Untergrund & Abdichtung", text: "Fachgerechter Aufbau der Nassbereiche.", bild: BILDER.abdichtung },
  { titel: "Fliesenarbeiten", text: "Wand- und Bodenflächen neu gestalten.", bild: BILDER.fliesenarbeit },
  { titel: "Ausstattung & Montage", text: "Ihr neues Bad fertigstellen und übergeben.", bild: BILDER.montage },
];

export const PRODUKTE: { titel: string; bild: Bild }[] = [
  { titel: "Waschplätze", bild: BILDER.warm },
  { titel: "Armaturen", bild: BILDER.armatur },
  { titel: "WC-Systeme", bild: BILDER.wc },
  /* nicht dasselbe Foto wie „Bodengleiche Dusche“ bei den Erweiterungen */
  { titel: "Duschen", bild: BILDER.duschwanne },
  { titel: "Fliesen", bild: BILDER.fliesen },
  { titel: "Badmöbel", bild: BILDER.waschtisch },
];

export const ABLAUF: { titel: string; text: string }[] = [
  { titel: "Wünsche besprechen", text: "Badpaket und Ausstattung auswählen." },
  { titel: "Vor Ort prüfen", text: "Maße, Bausubstanz und Installationstechnik klären." },
  { titel: "Festpreis erhalten", text: "Vollständigen Leistungsumfang verbindlich vereinbaren." },
  { titel: "Sanieren lassen", text: "Koordinierte Ausführung aller vereinbarten Gewerke." },
];

/* --------------------------------- Badwissen ------------------------------ */

export const WISSEN: { id: string; frage: string; antwort: string }[] = [
  {
    id: "wissen-1",
    frage: "Was kostet eine komplette Badsanierung in Frankfurt?",
    antwort:
      "Der Gesamtpreis richtet sich nach Raumgröße, Ausstattung, Bausubstanz und Installationstechnik. Ein verbindliches Angebot setzt eine technische Prüfung voraus.",
  },
  {
    id: "wissen-2",
    frage: "Was beinhaltet eine Badsanierung zum Festpreis?",
    antwort:
      "Der Festpreis umfasst sämtliche ausdrücklich vereinbarten Leistungen und Produkte. Der genaue Umfang wird vor der Beauftragung festgelegt.",
  },
  {
    id: "wissen-3",
    frage: "Sind Sanitär- und Elektroarbeiten enthalten?",
    antwort: "Die erforderlichen und vereinbarten Arbeiten werden nach Prüfung in das vollständige Festpreisangebot aufgenommen.",
  },
  {
    id: "wissen-4",
    frage: "Wie lange dauert eine Komplettbadsanierung?",
    antwort:
      "Die Dauer hängt von Umfang, Bestand, Trocknungszeiten und Materialverfügbarkeit ab. Ein individueller Ablauf wird vor Beginn abgestimmt.",
  },
  {
    id: "wissen-5",
    frage: "Was muss bei einem Frankfurter Altbaubad beachtet werden?",
    antwort:
      "Insbesondere Leitungszustand, Untergründe, Feuchtigkeitsschutz, Lüftung und bauliche Voraussetzungen müssen geprüft werden.",
  },
  {
    id: "wissen-6",
    frage: "Kann ich mein Badezimmer altersgerecht umbauen?",
    antwort: "Je nach räumlichen und technischen Voraussetzungen sind bodengleiche Duschen und weitere Komfortmaßnahmen möglich.",
  },
  {
    id: "wissen-7",
    frage: "Welche Ausstattung ist für mein Budget sinnvoll?",
    antwort: "Entscheidend sind langlebige Materialien, funktionale Ausstattung und eine fachgerechte Installation.",
  },
  {
    id: "wissen-8",
    frage: "Wann erhalte ich meinen verbindlichen Festpreis?",
    antwort: "Nach Aufmaß, technischer Prüfung und Abstimmung der gewünschten Ausstattung und Leistungen.",
  },
];

/* ------------------------------ Der Berater ------------------------------- */

export type Schritt = "umfang" | "groesse" | "wasch" | "paket" | "modell" | "extras" | "grundriss" | "zeit" | "zusammenfassung" | "anfrage";

export const SCHRITTE: Schritt[] = ["umfang", "groesse", "wasch", "paket", "modell", "extras", "grundriss", "zeit", "zusammenfassung", "anfrage"];

/** die Fragen auf dem kurzen Weg. Raumaufteilung und Zeitraum sind freiwillig
    und stehen in der Zusammenfassung zur Wahl */
export const FRAGEREIHE: Schritt[] = ["umfang", "groesse", "wasch", "paket", "extras"];

export const UMFAENGE = ["Komplettsanierung", "Nur kleine Reparatur", "Noch unsicher"];
export const GROESSEN = ["Bis 4 m²", "4–7 m²", "7–10 m²", "Über 10 m²", "Noch nicht bekannt"];
export const WASCHARTEN = ["Dusche", "Badewanne", "Beides", "Noch offen"];
export const GRUNDRISSE =["Ja", "Nein", "Noch offen"];
export const ZEITEN = ["Bald", "In einigen Monaten", "Noch offen"];

export const FRAGEN: Record<Schritt, string> = {
  umfang: "Möchten Sie Ihr Badezimmer komplett erneuern?",
  groesse: "Wie groß ist Ihr jetziges Bad?",
  wasch: "Möchten Sie eine Dusche, eine Badewanne oder beides?",
  paket: "Welche Ausstattung gefällt Ihnen?",
  modell: "Könnte Ihnen dieses Bad gefallen?",
  extras: "Was darf Ihr neues Bad noch können?",
  grundriss: "Möchten Sie die Raumaufteilung verändern?",
  zeit: "Wann möchten Sie sanieren?",
  zusammenfassung: "Ihr Projektprofil",
  anfrage: "Lassen Sie uns Ihr neues Bad besprechen.",
};

/** der Satz unter der Frage — zugleich, was die Stimme spricht */
export const SAETZE: Record<Schritt, string> = {
  umfang: "Guten Tag! Ich bin Ihr digitaler Badberater.",
  groesse: "Eine ungefähre Angabe genügt völlig.",
  wasch: "Was gut in Ihren Raum passt, klären wir beim Aufmaß.",
  paket: "Wählen Sie ein Badpaket – oder lassen Sie es noch offen.",
  modell: "Ein Beispiel mit echten Produkten. Keine bestätigte Eignung ohne Aufmaß.",
  extras: "Mehrere Wünsche sind möglich.",
  grundriss: "Zum Beispiel eine Dusche statt der Wanne oder ein anderer Platz für das WC.",
  zeit: "Eine ungefähre Angabe genügt.",
  zusammenfassung:
    "Damit wir Ihnen ein vollständiges Festpreisangebot erstellen können, müssen wir die Gegebenheiten vor Ort prüfen.",
  anfrage: "Unter welcher Telefonnummer können wir Sie erreichen?",
};

export const REPARATUR =
  "Wir sind auf umfassende Badsanierungen spezialisiert. Für einzelne Reparaturen sind wir leider nicht der richtige Ansprechpartner.";

/** Hintergrund des Monitors je Frage */
export const HINTERGRUND: Record<Schritt, Bild> = {
  /* „Altes Bad raus“: zur ersten Frage das zurückgebaute Bad */
  umfang: BILDER.rueckbau,
  groesse: BILDER.kompakt,
  wasch: BILDER.fliesenarbeit,
  modell: BILDER.komfort,
  /* nicht eines der drei Paketbilder, die darunter zur Wahl stehen */
  paket: BILDER.fliesen,
  extras: BILDER.premium,
  grundriss: BILDER.warm,
  zeit: BILDER.doppel,
  zusammenfassung: BILDER.montage,
  anfrage: BILDER.waschtisch,
};
