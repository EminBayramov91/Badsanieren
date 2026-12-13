"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { VoiceConversation } from "@elevenlabs/client";

import { Foto, Haken, Pfeil, TUERKIS } from "@/components/Teile";

import {
  BILDER,
  DATENSCHUTZ,
  EXTRAS,
  FRAGEN,
  GROESSEN,
  GRUNDRISSE,
  HINTERGRUND,
  LIVE_AGENT,
  PAKETE,
  PREISE_FREIGEGEBEN,
  REPARATUR,
  SAETZE,
  SCHRITTE,
  TELEFON,
  TELEFON_LINK,
  TON_DA,
  UMFAENGE,
  ZEITEN,
  euro,
  type Bild,
  type PaketId,
  type Schritt,
} from "@/lib/inhalt";

/* ---------------------------------------------------------------------------
   Der digitale Badberater — ein gemeinsamer Projektstand

   "Page cards, advisor and bottom form share state": die Paketkarten, die
   Erweiterungen, der Monitor und beide Anfragebögen lesen und schreiben
   denselben Stand. Bekannte Antworten fragt der Berater nicht noch einmal.

   Ton nur nach Klick, nie von selbst. Das Mikrofon fragt der Browser erst,
   wenn das Live-Gespräch ausdrücklich gestartet wird. Abschicken kann nur
   der Kunde; Erfolg erst, wenn der Server ihn bestätigt.
--------------------------------------------------------------------------- */

export interface Projekt {
  umfang: string;
  groesse: string;
  paket: PaketId | "";
  extras: string[];
  grundriss: string;
  zeit: string;
  notiz: string;
}

interface Kontakt {
  name: string;
  plz: string;
  telefon: string;
  datenschutz: boolean;
  fangfeld: string;
}

type Feld = "name" | "plz" | "telefon" | "datenschutz";

type Status =
  | { art: "offen" }
  | { art: "sendet" }
  | { art: "gesendet" }
  | { art: "fehler"; meldung: string; felder: Partial<Record<Feld, string>>; bogen: string };

type Live = "aus" | "verbindet" | "an";

/** die Berater-Stimme — eine Aufnahme je Frage */
const STIMME: Partial<Record<Schritt, string>> = {
  umfang: "/ton/umfang.mp3",
  groesse: "/ton/groesse.mp3",
  paket: "/ton/paket.mp3",
  extras: "/ton/extras.mp3",
  grundriss: "/ton/grundriss.mp3",
  zeit: "/ton/zeit.mp3",
  zusammenfassung: "/ton/zusammenfassung.mp3",
  anfrage: "/ton/anfrage.mp3",
};

interface Stand {
  projekt: Projekt;
  setze: (teil: Partial<Projekt>) => void;
  extraUmschalten: (label: string) => void;
  paketWaehlen: (id: PaketId) => void;
  schritt: Schritt;
  weiter: (n: Schritt) => void;
  weiterNach: (n: Schritt, p?: Projekt) => void;
  zurueck: () => void;
  kannZurueck: boolean;
  reparatur: boolean;
  setReparatur: (r: boolean) => void;
  kontakt: Kontakt;
  setzeKontakt: (teil: Partial<Kontakt>) => void;
  status: Status;
  senden: (bogen: string) => Promise<void>;
  ton: boolean;
  spielt: boolean;
  tonUmschalten: () => void;
  live: Live;
  liveFehler: string;
  liveStarten: () => void;
  liveBeenden: () => void;
  liveSchreiben: (text: string) => void;
}

const LEER: Projekt = { umfang: "", groesse: "", paket: "", extras: [], grundriss: "", zeit: "", notiz: "" };

const PLZ = /^\d{5}$/;
const TELEFONMUSTER = /^[+()/\d\s.-]{6,}$/;

const Kontext = createContext<Stand | null>(null);

function useStand(): Stand {
  const s = useContext(Kontext);
  if (!s) throw new Error("Badberatung außerhalb des Projektstands");
  return s;
}

/** nur Werte annehmen, die es auf dem Bildschirm auch gibt */
function passend(wert: unknown, liste: string[]): string {
  if (typeof wert !== "string") return "";
  const glatt = (s: string) =>
    s.toLowerCase().replace(/[‐-―-]/g, "-").replace(/\bm2\b/g, "m²").replace(/\s+/g, " ").trim();
  const w = glatt(wert);
  return liste.find((l) => glatt(l) === w) ?? "";
}

function paketName(id: string): string {
  return PAKETE.find((p) => p.id === id)?.name ?? "";
}

/** die nächste Frage, deren Antwort noch fehlt — bekannte Antworten nicht wiederholen */
function folgt(nach: Schritt, p: Projekt): Schritt {
  const reihe: Schritt[] = ["umfang", "groesse", "paket", "extras", "grundriss", "zeit", "zusammenfassung"];
  const beantwortet: Partial<Record<Schritt, boolean>> = {
    umfang: Boolean(p.umfang),
    groesse: Boolean(p.groesse),
    paket: Boolean(p.paket),
    extras: p.extras.length > 0,
    grundriss: Boolean(p.grundriss),
    zeit: Boolean(p.zeit),
  };
  const ab = reihe.indexOf(nach) + 1;
  return reihe.slice(ab).find((s) => !beantwortet[s]) ?? "zusammenfassung";
}

export function bausteine(p: Projekt): string[] {
  return [
    p.umfang,
    p.groesse && p.groesse !== "Noch nicht bekannt" ? `Bad ${p.groesse}` : "",
    p.paket ? `Paket ${paketName(p.paket)}` : "",
    ...p.extras,
    p.grundriss === "Ja" ? "Raumaufteilung ändern" : p.grundriss === "Nein" ? "Raumaufteilung beibehalten" : "",
    p.zeit && p.zeit !== "Noch offen" ? `Beginn: ${p.zeit}` : "",
  ].filter(Boolean);
}

export function Projektstand({ children }: { children: ReactNode }) {
  const [projekt, setProjekt] = useState<Projekt>(LEER);
  const [verlauf, setVerlauf] = useState<Schritt[]>(["umfang"]);
  const [reparatur, setReparatur] = useState(false);
  const [kontakt, setKontaktState] = useState<Kontakt>({ name: "", plz: "", telefon: "", datenschutz: false, fangfeld: "" });
  const [status, setStatus] = useState<Status>({ art: "offen" });
  const [ton, setTon] = useState(false);
  const [spielt, setSpielt] = useState(false);
  const [live, setLive] = useState<Live>("aus");
  const [liveFehler, setLiveFehler] = useState("");
  const audio = useRef<HTMLAudioElement | null>(null);
  const begonnen = useRef(0);
  const vorgang = useRef("");
  const gespraech = useRef<VoiceConversation | null>(null);
  const liveAn = useRef(false);
  const schritt = verlauf[verlauf.length - 1];

  /* Klicks erfährt der Berater als stille Notiz — er fragt nicht nach,
     was schon gewählt ist */
  useEffect(() => {
    if (live !== "an") return;
    gespraech.current?.sendContextualUpdate(`Stand auf dem Bildschirm – Schritt: ${schritt}. ${JSON.stringify(projekt)}`);
  }, [live, schritt, projekt]);

  useEffect(() => () => void gespraech.current?.endSession(), []);

  function beginne() {
    if (!begonnen.current) begonnen.current = Date.now();
  }

  function still() {
    audio.current?.pause();
    setSpielt(false);
  }

  function sprich(s: Schritt) {
    still();
    const datei = STIMME[s];
    if (!datei) return;
    const a = audio.current ?? new Audio();
    audio.current = a;
    a.src = datei;
    a.onended = () => setSpielt(false);
    a.onerror = () => setSpielt(false);
    a.play().then(
      () => setSpielt(true),
      () => setSpielt(false),
    );
  }

  function weiter(n: Schritt) {
    beginne();
    setReparatur(false);
    setVerlauf((v) => (v[v.length - 1] === n ? v : [...v, n]));
    if (ton && !liveAn.current) sprich(n);
    else still();
  }

  function weiterNach(n: Schritt, p: Projekt = projekt) {
    weiter(folgt(n, p));
  }

  function zurueck() {
    setReparatur(false);
    if (verlauf.length <= 1) return;
    const neu = verlauf.slice(0, -1);
    setVerlauf(neu);
    if (ton && !liveAn.current) sprich(neu[neu.length - 1]);
    else still();
  }

  function setze(teil: Partial<Projekt>) {
    beginne();
    setProjekt((p) => ({ ...p, ...teil }));
  }

  function extraUmschalten(label: string) {
    beginne();
    setProjekt((p) => ({
      ...p,
      extras: p.extras.includes(label) ? p.extras.filter((e) => e !== label) : [...p.extras, label],
    }));
  }

  /* Paketkarte auf der Seite: Paket merken, zum Berater, nächste offene Frage */
  function paketWaehlen(id: PaketId) {
    const neu: Projekt = { ...projekt, paket: id, umfang: projekt.umfang || "Komplettsanierung" };
    setProjekt(neu);
    weiter(folgt("paket", neu) === "zusammenfassung" ? "zusammenfassung" : neu.groesse ? folgt("paket", neu) : "groesse");
    document.getElementById("beratung")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---- das Live-Gespräch ------------------------------------------------- */
  async function liveStarten() {
    if (live !== "aus") return;
    if (!LIVE_AGENT) {
      setLiveFehler("Das Live-Gespräch ist in dieser Vorschau noch nicht verbunden. Sie können einfach klicken.");
      return;
    }
    beginne();
    still();
    setTon(false);
    setLiveFehler("");
    setLive("verbindet");
    liveAn.current = true;
    try {
      const { VoiceConversation } = await import("@elevenlabs/client");
      gespraech.current = await VoiceConversation.startSession({
        agentId: LIVE_AGENT,
        /* WebSocket: nur so kommt die Seitenadresse für die Freigabeliste an */
        connectionType: "websocket",
        clientTools: {
          show_question: ({ schritt: s }: { schritt?: string }) => {
            const ziel = SCHRITTE.find((x) => x === s);
            if (ziel) weiter(ziel);
            return ziel ? "angezeigt" : "unbekannter Schritt";
          },
          update_project: (p: Record<string, unknown>) => {
            const teil: Partial<Projekt> = {};
            const umfang = passend(p.umfang, UMFAENGE);
            if (umfang) teil.umfang = umfang;
            const groesse = passend(p.groesse, GROESSEN);
            if (groesse) teil.groesse = groesse;
            const paket = passend(p.paket, PAKETE.map((x) => x.name));
            if (paket) teil.paket = PAKETE.find((x) => x.name === paket)?.id ?? "";
            const grundriss = passend(p.grundriss, GRUNDRISSE);
            if (grundriss) teil.grundriss = grundriss;
            const zeit = passend(p.zeit, ZEITEN);
            if (zeit) teil.zeit = zeit;
            const extras =
              typeof p.extras === "string"
                ? p.extras
                    .split(/[,;]| und /)
                    .map((e) => passend(e, EXTRAS.map((x) => x.label)))
                    .filter(Boolean)
                : [];
            const notiz = typeof p.notiz === "string" ? p.notiz.trim().slice(0, 300) : "";
            setProjekt((alt) => ({
              ...alt,
              ...teil,
              extras: extras.length ? Array.from(new Set([...alt.extras, ...extras])) : alt.extras,
              notiz: notiz ? (alt.notiz ? `${alt.notiz} | ${notiz}` : notiz) : alt.notiz,
            }));
            return "gespeichert";
          },
          open_lead_form: () => {
            weiter("anfrage");
            return "Formular geöffnet";
          },
          fill_contact: (k: { telefon?: string; name?: string; plz?: string }) => {
            const teil: Partial<Kontakt> = {};
            if (typeof k.telefon === "string" && k.telefon.trim()) teil.telefon = k.telefon.trim().slice(0, 40);
            if (typeof k.name === "string" && k.name.trim()) teil.name = k.name.trim().slice(0, 80);
            if (typeof k.plz === "string" && k.plz.replace(/\D/g, "")) teil.plz = k.plz.replace(/\D/g, "").slice(0, 5);
            setKontaktState((alt) => ({ ...alt, ...teil }));
            return "eingetragen – der Kunde prüft und schickt selbst ab";
          },
        },
        onConnect: () => setLive("an"),
        onModeChange: ({ mode }) => setSpielt(mode === "speaking"),
        onDisconnect: () => {
          liveAn.current = false;
          gespraech.current = null;
          setLive("aus");
          setSpielt(false);
        },
        onError: () => setLiveFehler("Die Verbindung zum Live-Berater ist unterbrochen. Sie können einfach weiter klicken."),
      });
    } catch {
      liveAn.current = false;
      gespraech.current = null;
      setLive("aus");
      setLiveFehler("Das Live-Gespräch konnte nicht starten – bitte erlauben Sie das Mikrofon oder wählen Sie einfach aus.");
    }
  }

  function liveBeenden() {
    void gespraech.current?.endSession();
  }

  function liveSchreiben(text: string) {
    gespraech.current?.sendUserMessage(text);
  }

  function tonUmschalten() {
    if (ton) {
      setTon(false);
      still();
    } else {
      setTon(true);
      sprich(schritt);
    }
  }

  function setzeKontakt(teil: Partial<Kontakt>) {
    beginne();
    setKontaktState((k) => ({ ...k, ...teil }));
    if (status.art === "fehler") setStatus({ art: "offen" });
  }

  async function senden(bogen: string) {
    if (status.art === "sendet" || status.art === "gesendet") return;
    const felder: Partial<Record<Feld, string>> = {};
    if (!kontakt.name.trim()) felder.name = "Bitte tragen Sie Ihren Namen ein.";
    if (!PLZ.test(kontakt.plz.trim())) felder.plz = "Bitte geben Sie Ihre fünfstellige Postleitzahl an.";
    if (!TELEFONMUSTER.test(kontakt.telefon.trim()) || kontakt.telefon.replace(/\D/g, "").length < 6) {
      felder.telefon = "Bitte geben Sie eine Telefonnummer an, unter der wir Sie erreichen.";
    }
    if (!kontakt.datenschutz) felder.datenschutz = "Bitte bestätigen Sie die Datenschutzhinweise.";
    if (Object.keys(felder).length > 0) {
      setStatus({ art: "fehler", meldung: "Bitte prüfen Sie die markierten Angaben.", felder, bogen });
      return;
    }
    if (!vorgang.current) {
      vorgang.current = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `bs-${Date.now()}`;
    }
    setStatus({ art: "sendet" });
    try {
      const antwort = await fetch("/api/anfrage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vorgang: vorgang.current,
          quelle: window.location.href,
          name: kontakt.name.trim(),
          plz: kontakt.plz.trim(),
          telefon: kontakt.telefon.trim(),
          einwilligung: kontakt.datenschutz,
          fangfeld: kontakt.fangfeld,
          begonnen: begonnen.current,
          projekt: { ...projekt, paket: paketName(projekt.paket) },
        }),
      });
      const daten = (await antwort.json().catch(() => ({}))) as { ok?: boolean; meldung?: string; fehler?: Partial<Record<Feld, string>> };
      if (antwort.ok && daten.ok) {
        setStatus({ art: "gesendet" });
        return;
      }
      setStatus({
        art: "fehler",
        meldung:
          daten.meldung ??
          `Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder rufen Sie uns an unter ${TELEFON}.`,
        felder: daten.fehler ?? {},
        bogen,
      });
    } catch {
      setStatus({
        art: "fehler",
        meldung: `Keine Verbindung. Ihre Angaben bleiben erhalten – bitte versuchen Sie es erneut oder rufen Sie uns an unter ${TELEFON}.`,
        felder: {},
        bogen,
      });
    }
  }

  const wert: Stand = {
    projekt,
    setze,
    extraUmschalten,
    paketWaehlen,
    schritt,
    weiter,
    weiterNach,
    zurueck,
    kannZurueck: verlauf.length > 1,
    reparatur,
    setReparatur,
    kontakt,
    setzeKontakt,
    status,
    senden,
    ton,
    spielt,
    tonUmschalten,
    live,
    liveFehler,
    liveStarten: () => void liveStarten(),
    liveBeenden,
    liveSchreiben,
  };

  return <Kontext.Provider value={wert}>{children}</Kontext.Provider>;
}

/* ===========================================================================
   Kleine Bausteine
=========================================================================== */

function Mikrofon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 24 24">
      <rect height="12" rx="4" stroke="currentColor" strokeWidth="2" width="8" x="8" y="2.5" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3.5" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

function Halt({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 24 24">
      <rect height="10" rx="1.5" width="10" x="7" y="7" />
    </svg>
  );
}

function Lautsprecher({ an }: { an: boolean }) {
  return (
    <svg aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24">
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.9" />
      {an ? (
        <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" strokeLinecap="round" strokeWidth="1.9" />
      ) : (
        <path d="m16 9.5 5 5m0-5-5 5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.9" />
      )}
    </svg>
  );
}

function Tastatur() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24">
      <rect height="12" rx="2" stroke="currentColor" strokeWidth="1.8" width="20" x="2" y="6" />
      <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  );
}

function Welle({ spielt, className = "" }: { spielt: boolean; className?: string }) {
  const hoehen = [8, 14, 10, 20, 26, 16, 22, 12, 18, 9, 14, 7];
  return (
    <span aria-hidden="true" className={`bs-welle flex items-center gap-[3px] ${className}`} data-spielt={spielt}>
      {hoehen.map((h, i) => (
        <span key={i} style={{ height: h }} />
      ))}
    </span>
  );
}

/** eine Antwort zum Antippen — groß genug für den Daumen */
const WAHL =
  "flex min-h-13 w-full items-center justify-between gap-3 rounded-fliese border-[1.5px] px-4 py-2 text-left font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-royal";

const LEISE =
  "inline-flex min-h-12 items-center gap-2 rounded-full border-[1.5px] border-linie bg-white px-4 font-semibold text-royal transition-colors hover:border-royal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-royal";

/* ===========================================================================
   Der Monitor

   Aufbau nach den Referenzbildern des Pakets: Berater links, großes Bild
   rechts, darunter Frage und zwei bis vier Antworten, unten Mikrofon, Ton,
   Tastatur, Zurück und Fortschritt. Hell gehalten — der Bildschirm einer
   Beratung am Tisch, nicht ein Fernseher.
=========================================================================== */

const HINTERGRUENDE: Bild[] = Array.from(new Map(Object.values(HINTERGRUND).map((b) => [b.src, b])).values());

/** die eigentlichen Fragen — Zusammenfassung und Anfrage folgen danach */
const FRAGEREIHE: Schritt[] = ["umfang", "groesse", "paket", "extras", "grundriss", "zeit"];

const PROFIL: { s: Schritt; titel: string }[] = [
  { s: "umfang", titel: "Umfang" },
  { s: "groesse", titel: "Badgröße" },
  { s: "paket", titel: "Badpaket" },
  { s: "extras", titel: "Erweiterungen" },
  { s: "grundriss", titel: "Raumaufteilung" },
  { s: "zeit", titel: "Zeitraum" },
];

function profilWert(s: Schritt, p: Projekt): string {
  if (s === "umfang") return p.umfang;
  if (s === "groesse") return p.groesse;
  if (s === "paket") return paketName(p.paket);
  if (s === "extras") return p.extras.join(", ");
  if (s === "grundriss") return p.grundriss === "Ja" ? "Ändern" : p.grundriss === "Nein" ? "Beibehalten" : p.grundriss;
  if (s === "zeit") return p.zeit;
  return "";
}

function standText(s: Schritt): string {
  const i = FRAGEREIHE.indexOf(s);
  if (i >= 0) return `Frage ${i + 1} von ${FRAGEREIHE.length}`;
  return s === "zusammenfassung" ? "Ihr Projektprofil" : "Ihre Anfrage";
}

function Antworten({
  werte,
  feld,
  nach,
}: {
  werte: string[];
  feld: "groesse" | "grundriss" | "zeit";
  nach: Schritt;
}) {
  const { projekt, setze, weiterNach } = useStand();
  return (
    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {werte.map((w) => {
        const gewaehlt = projekt[feld] === w;
        return (
          <button
            aria-pressed={gewaehlt}
            className={`${WAHL} ${gewaehlt ? "border-tuerkis bg-tuerkis/10" : "border-linie bg-white hover:border-royal"}`}
            key={w}
            onClick={() => {
              const neu = { ...projekt, [feld]: w };
              setze({ [feld]: w } as Partial<Projekt>);
              weiterNach(nach, neu);
            }}
            type="button"
          >
            {w}
            {gewaehlt ? <Haken className="h-5 w-5 text-tuerkis-text" /> : <Pfeil className="h-5 w-5 text-royal" />}
          </button>
        );
      })}
    </div>
  );
}

/** Auswahl mit Foto — auf dem Telefon quer (Bild links), sonst hoch */
function Bildkarte({
  titel,
  text,
  bild,
  gewaehlt,
  onClick,
  zusatz,
}: {
  titel: string;
  text?: string;
  bild: Bild;
  gewaehlt: boolean;
  onClick: () => void;
  zusatz?: string;
}) {
  return (
    <button
      aria-pressed={gewaehlt}
      className={`group flex h-full w-full overflow-hidden rounded-[18px] border-[1.5px] bg-white p-1.5 text-left transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-royal sm:flex-col ${
        gewaehlt ? "border-tuerkis ring-2 ring-tuerkis" : "border-linie hover:border-royal/40 hover:shadow-karte"
      }`}
      onClick={onClick}
      type="button"
    >
      <span className="relative block aspect-square w-28 shrink-0 overflow-hidden rounded-[13px] sm:aspect-[4/3] sm:w-full">
        <Foto bild={bild} sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 112px" />
        {gewaehlt && (
          <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-tuerkis text-tinte">
            <Haken />
          </span>
        )}
      </span>
      <span className="flex flex-1 items-center justify-between gap-2 px-2.5 py-2.5 sm:items-start">
        <span>
          <span className="kopf block text-[1.1rem] text-royal">{titel}</span>
          {text && <span className="mt-0.5 block text-sm leading-snug text-tinte/75">{text}</span>}
          {zusatz && <span className="mt-1 block text-sm font-semibold text-tuerkis-text">{zusatz}</span>}
        </span>
        {!gewaehlt && <Pfeil className="h-5 w-5 shrink-0 text-royal sm:mt-1" />}
      </span>
    </button>
  );
}

function preiszeile(preis: number): string {
  return PREISE_FREIGEGEBEN ? `ab ${euro(preis)}` : `Beispielpreis ab ${euro(preis)}`;
}

export function Monitor() {
  const stand = useStand();
  const { projekt, schritt, weiter, weiterNach, zurueck, kannZurueck, setze, extraUmschalten, reparatur, setReparatur } = stand;
  const { ton, spielt, tonUmschalten, live, liveFehler, liveStarten, liveBeenden, liveSchreiben } = stand;
  const [panel, setPanel] = useState(false);
  const [tippen, setTippen] = useState(false);
  const [eingabe, setEingabe] = useState("");
  const [antwort, setAntwort] = useState("");
  const frageId = useId();
  const aktiv = HINTERGRUND[schritt].src;
  const stelle = FRAGEREIHE.indexOf(schritt);
  const anteil = stelle >= 0 ? stelle / FRAGEREIHE.length : 1;

  /* getippte Antwort: nur, was eindeutig zu einer Auswahl passt */
  function tippeAntwort(text: string) {
    const t = text.toLowerCase();
    const finde = (liste: string[]) => liste.find((l) => t.includes(l.toLowerCase()));
    if (/reparatur|tropf|undicht|kleinigkeit/.test(t)) {
      setReparatur(true);
      return "";
    }
    if (schritt === "umfang" && /komplett|ganz|alles|neu/.test(t)) {
      const neu = { ...projekt, umfang: "Komplettsanierung" };
      setze({ umfang: "Komplettsanierung" });
      weiterNach("umfang", neu);
      return "Verstanden: Komplettsanierung.";
    }
    const qm = t.match(/(\d{1,2})\s*(qm|m²|m2|quadrat)/);
    if (qm) {
      const n = Number(qm[1]);
      const g = n <= 4 ? "Bis 4 m²" : n <= 7 ? "4–7 m²" : n <= 10 ? "7–10 m²" : "Über 10 m²";
      const neu = { ...projekt, groesse: g };
      setze({ groesse: g });
      weiterNach("groesse", neu);
      return `Verstanden: ${g}.`;
    }
    const paket = PAKETE.find((p) => t.includes(p.name.toLowerCase()));
    if (paket) {
      const neu = { ...projekt, paket: paket.id };
      setze({ paket: paket.id });
      weiterNach("paket", neu);
      return `Verstanden: Paket ${paket.name}.`;
    }
    const extra = EXTRAS.filter((e) => t.includes(e.label.toLowerCase().split(" ").pop() ?? "§"));
    if (extra.length) {
      extra.forEach((e) => !projekt.extras.includes(e.label) && extraUmschalten(e.label));
      return `Verstanden: ${extra.map((e) => e.label).join(", ")}.`;
    }
    const zeit = finde(ZEITEN);
    if (schritt === "zeit" && zeit) {
      setze({ zeit });
      weiter("zusammenfassung");
      return `Verstanden: ${zeit}.`;
    }
    setze({ notiz: projekt.notiz ? `${projekt.notiz} | ${text}` : text });
    return "Danke, ich habe Ihren Wunsch notiert. Wählen Sie bitte oben aus, was am besten passt.";
  }

  const beraterStatus =
    live === "an" ? (spielt ? "spricht gerade" : "hört zu – sprechen Sie einfach") : live === "verbindet" ? "verbindet …" : "KI-gestützt";

  return (
    <div className="mx-auto w-full max-w-[1320px]">
      <section aria-labelledby={frageId} className="overflow-hidden rounded-karte bg-white text-tinte shadow-[0_30px_60px_-30px_rgb(3_20_50/0.55)]">
        {/* Kopfzeile mit Fortschritt */}
        <div className="flex items-center justify-between gap-3 border-b border-linie px-4 py-2.5 sm:px-6">
          <p className="flex items-baseline gap-3">
            <span className="kopf text-[1.2rem] font-extrabold text-royal">
              badsanieren<span className="text-tuerkis">.</span>
            </span>
            <span className="hidden text-sm font-medium text-leise sm:inline">Digitale Badberatung</span>
          </p>
          <p aria-live="polite" className="ziffern rounded-full bg-eis px-3 py-1 text-sm font-semibold text-royal">
            {standText(schritt)}
          </p>
        </div>
        <div aria-hidden="true" className="h-1 bg-eis">
          <div className="h-full bg-tuerkis transition-[width] duration-300" style={{ width: `${Math.max(anteil, 0.04) * 100}%` }} />
        </div>

        <div className="grid md:grid-cols-[250px_1fr] lg:grid-cols-[280px_1fr]">
          {/* Berater und das wachsende Projektprofil */}
          <aside className="border-b border-linie bg-eis p-4 md:border-b-0 md:border-r md:p-5">
            <div className="flex items-center gap-3 md:block">
              <figure className="relative h-14 w-14 shrink-0 overflow-hidden rounded-fliese md:aspect-square md:h-auto md:w-full">
                <Image alt={BILDER.berater.alt} className="object-cover object-top" fill sizes="(min-width: 1024px) 240px, (min-width: 768px) 210px, 56px" src={BILDER.berater.src} />
              </figure>
              <div className="md:mt-3">
                <p className="font-semibold leading-tight">Virtueller Badberater</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-tinte/70">
                  {live !== "aus" && <span className="h-2 w-2 shrink-0 rounded-full bg-[#1f8f4e]" />}
                  {beraterStatus}
                </p>
              </div>
            </div>

            <div className="mt-6 hidden md:block">
              <p className="text-sm font-bold text-tinte">Ihr Projektprofil</p>
              <ol className="mt-3 space-y-1">
                {PROFIL.map(({ s, titel }, i) => {
                  const wert = profilWert(s, projekt);
                  const jetzt = s === schritt && !reparatur;
                  return (
                    <li key={s}>
                      <button
                        aria-current={jetzt ? "step" : undefined}
                        className={`flex min-h-11 w-full items-center gap-3 rounded-[10px] px-2.5 py-2 text-left transition-colors focus-visible:outline-3 focus-visible:outline-royal disabled:cursor-default ${
                          jetzt ? "bg-white shadow-karte" : wert ? "hover:bg-white" : ""
                        }`}
                        disabled={!wert || jetzt}
                        onClick={() => weiter(s)}
                        type="button"
                      >
                        {/* Die sechs Fragen sind eine echte Reihenfolge — daher Nummern */}
                        <span
                          className={`ziffern flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[0.8rem] font-bold ${
                            wert ? "bg-tuerkis text-tinte" : jetzt ? "bg-royal text-white" : "border-2 border-[#9db2c7] bg-white text-leise"
                          }`}
                        >
                          {wert ? <Haken className="h-3.5 w-3.5" /> : i + 1}
                        </span>
                        <span className="min-w-0">
                          <span className={`block text-[0.95rem] font-semibold leading-tight ${jetzt ? "text-royal" : wert ? "text-tinte" : "text-leise"}`}>{titel}</span>
                          {wert && <span className="mt-0.5 block truncate text-sm text-leise">{wert}</span>}
                          {jetzt && <span className="mt-0.5 block text-sm font-medium text-royal">Aktuelle Frage</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </aside>

          {/* Bild, Frage und Antworten */}
          <div className="min-w-0">
            <div className="relative aspect-[16/9] bg-eis md:aspect-[21/8]">
              {HINTERGRUENDE.map((b) => (
                <div aria-hidden={b.src !== aktiv} className="bs-bild absolute inset-0" data-aktiv={b.src === aktiv} key={b.src}>
                  <Foto bild={b} sizes="(min-width: 1320px) 1000px, (min-width: 768px) 70vw, 100vw" />
                </div>
              ))}
              <span className="absolute bottom-0 left-0 bg-nacht/85 px-2 py-1 text-xs text-white">Beispielbild aus einem RADEX-Projekt</span>
            </div>

            <div className="bs-frage p-4 sm:p-6 lg:p-8" key={`${schritt}-${reparatur}`}>
              <div className="flex items-start gap-4">
                {(spielt || live === "an") && <Welle className="mt-3 hidden shrink-0 text-tuerkis-text sm:flex" spielt={spielt} />}
                <div>
                  <h3 className="kopf text-[1.6rem] text-royal sm:text-[2rem]" id={frageId}>
                    {reparatur ? "Wir sind auf umfassende Badsanierungen spezialisiert." : FRAGEN[schritt]}
                  </h3>
                  <p className="mt-1.5 text-tinte/75">{reparatur ? REPARATUR : SAETZE[schritt]}</p>
                </div>
              </div>

              <div className="mt-5">
                {reparatur && (
                  <div className="flex flex-wrap gap-3">
                    <button
                      className={TUERKIS}
                      onClick={() => {
                        const neu = { ...projekt, umfang: "Komplettsanierung" };
                        setze({ umfang: "Komplettsanierung" });
                        weiterNach("umfang", neu);
                      }}
                      type="button"
                    >
                      Doch: Bad komplett erneuern <Pfeil />
                    </button>
                    <button className={LEISE} onClick={() => setReparatur(false)} type="button">
                      Zurück
                    </button>
                  </div>
                )}

                {!reparatur && schritt === "umfang" && (
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Bildkarte
                      bild={BILDER.hero}
                      gewaehlt={projekt.umfang === "Komplettsanierung"}
                      onClick={() => {
                        const neu = { ...projekt, umfang: "Komplettsanierung" };
                        setze({ umfang: "Komplettsanierung" });
                        weiterNach("umfang", neu);
                      }}
                      text="Altes Bad raus, neues Bad rein"
                      titel="Komplettsanierung"
                    />
                    <Bildkarte bild={BILDER.armatur} gewaehlt={false} onClick={() => setReparatur(true)} text="Einzelne Teile tauschen" titel="Nur kleine Reparatur" />
                    <Bildkarte
                      bild={BILDER.warm}
                      gewaehlt={projekt.umfang === "Noch unsicher"}
                      onClick={() => {
                        const neu = { ...projekt, umfang: "Noch unsicher" };
                        setze({ umfang: "Noch unsicher" });
                        weiterNach("umfang", neu);
                      }}
                      text="Wir beraten Sie gerne"
                      titel="Noch unsicher"
                    />
                  </div>
                )}

                {!reparatur && schritt === "groesse" && <Antworten feld="groesse" nach="groesse" werte={GROESSEN} />}

                {!reparatur && schritt === "paket" && (
                  <>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {PAKETE.map((p) => (
                        <Bildkarte
                          bild={p.bild}
                          gewaehlt={projekt.paket === p.id}
                          key={p.id}
                          onClick={() => {
                            const neu = { ...projekt, paket: p.id };
                            setze({ paket: p.id });
                            weiterNach("paket", neu);
                          }}
                          text={`${p.claim} Beispielgröße ${p.groesse}`}
                          titel={p.name}
                          zusatz={preiszeile(p.preis)}
                        />
                      ))}
                    </div>
                    <button
                      className="mt-3 inline-flex min-h-11 items-center gap-1 font-semibold text-royal underline underline-offset-4"
                      onClick={() => {
                        setze({ paket: "" });
                        weiterNach("paket");
                      }}
                      type="button"
                    >
                      Noch offen – weiter <Pfeil className="h-4 w-4" />
                    </button>
                  </>
                )}

                {!reparatur && schritt === "extras" && (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      {EXTRAS.map((e) => (
                        <Bildkarte bild={e.bild} gewaehlt={projekt.extras.includes(e.label)} key={e.label} onClick={() => extraUmschalten(e.label)} text={e.text} titel={e.label} />
                      ))}
                    </div>
                    <button className={`${TUERKIS} mt-4`} onClick={() => weiterNach("extras")} type="button">
                      {projekt.extras.length ? "Auswahl übernehmen" : "Weiter ohne Erweiterung"} <Pfeil />
                    </button>
                  </>
                )}

                {!reparatur && schritt === "grundriss" && <Antworten feld="grundriss" nach="grundriss" werte={GRUNDRISSE} />}
                {!reparatur && schritt === "zeit" && <Antworten feld="zeit" nach="zeit" werte={ZEITEN} />}

                {!reparatur && schritt === "zusammenfassung" && (
                  <>
                    <ul aria-label="Ihre Angaben" className="flex flex-wrap gap-2">
                      {bausteine(projekt).map((b) => (
                        <li className="flex items-center gap-1.5 rounded-fliese bg-eis px-3 py-1.5 text-sm font-semibold text-royal" key={b}>
                          <Haken className="h-3.5 w-3.5 text-tuerkis-text" />
                          {b}
                        </li>
                      ))}
                    </ul>
                    <button className={`${TUERKIS} mt-5`} onClick={() => weiter("anfrage")} type="button">
                      Festpreisangebot anfragen <Pfeil />
                    </button>
                  </>
                )}

                {!reparatur && schritt === "anfrage" && <Leadformular imBerater />}
              </div>
            </div>
          </div>
        </div>

        {/* Bedienleiste: Ton, Mikrofon, Tastatur, Zurück */}
        <div className="border-t border-linie bg-eis px-3 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {TON_DA && live === "aus" && (
              <button aria-label={ton ? "Berater stumm schalten" : "Berater anhören"} aria-pressed={ton} className={LEISE} onClick={tonUmschalten} type="button">
                <Lautsprecher an={ton} />
                <span className="hidden lg:inline">{ton ? "Ton aus" : "Berater anhören"}</span>
              </button>
            )}
            {live === "aus" ? (
              <button
                aria-expanded={panel}
                className="inline-flex min-h-12 items-center gap-3 rounded-full bg-royal py-1.5 pl-1.5 pr-5 font-semibold text-white transition-colors hover:bg-royal-tief focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-royal"
                onClick={() => setPanel((p) => !p)}
                type="button"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-tuerkis text-tinte">
                  <Mikrofon className="h-5 w-5" />
                </span>
                Sprechen statt klicken
              </button>
            ) : (
              <button
                className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#a61e27] py-1.5 pl-1.5 pr-5 font-semibold text-white transition-colors hover:bg-[#8a1820] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-royal"
                onClick={liveBeenden}
                type="button"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                  <Halt />
                </span>
                Gespräch beenden
              </button>
            )}
            <button aria-expanded={tippen} className={LEISE} onClick={() => setTippen((t) => !t)} type="button">
              <Tastatur /> Lieber tippen?
            </button>
            {kannZurueck && !reparatur && (
              <button className="ml-auto inline-flex min-h-12 items-center gap-1 px-2 font-semibold text-royal hover:underline hover:underline-offset-4" onClick={zurueck} type="button">
                <Pfeil className="h-4 w-4 rotate-180" /> Zurück
              </button>
            )}
          </div>

          {liveFehler && (
            <p className="mt-2 text-sm font-semibold text-royal" role="alert">
              {liveFehler}
            </p>
          )}

          {panel && live === "aus" && (
            <div className="mt-3 flex max-w-[860px] flex-col gap-3 rounded-fliese border border-linie bg-white p-3 sm:flex-row sm:items-center sm:p-4">
              <button
                className={`${TUERKIS} shrink-0 whitespace-nowrap`}
                onClick={() => {
                  setPanel(false);
                  liveStarten();
                }}
                type="button"
              >
                <Mikrofon className="h-5 w-5" /> Live-Gespräch starten
              </button>
              <p className="text-sm leading-relaxed text-tinte/80">
                Ihr Gesprächspartner ist ein KI-Berater. Für das Gespräch fragt Ihr Browser nach dem Mikrofon; Ihre Sprache wird dafür von ElevenLabs
                verarbeitet. Abschicken können nur Sie selbst. Mehr in den{" "}
                <a className="font-semibold text-royal underline underline-offset-2" href={DATENSCHUTZ} rel="noopener" target="_blank">
                  Datenschutzhinweisen
                </a>
                .
              </p>
            </div>
          )}

          {(tippen || live === "an") && (
            <form
              className="mt-3 max-w-[860px] rounded-fliese border border-linie bg-white p-3 sm:p-4"
              onSubmit={(e) => {
                e.preventDefault();
                const text = eingabe.trim();
                if (!text) return;
                if (live === "an") {
                  liveSchreiben(text);
                  setAntwort("");
                } else {
                  setAntwort(tippeAntwort(text));
                }
                setEingabe("");
              }}
            >
              <label className="block text-sm font-semibold" htmlFor={`${frageId}-eingabe`}>
                {live === "an" ? "Oder schreiben Sie dem Berater:" : "Ihre Antwort – zum Beispiel „Komplettbad, etwa 6 qm, Komfort“"}
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  className="min-h-12 flex-1 rounded-fliese border-2 border-[#aebccb] bg-white px-4 text-tinte placeholder:text-tinte/50 focus-visible:border-royal focus-visible:outline-none"
                  id={`${frageId}-eingabe`}
                  onChange={(e) => setEingabe(e.target.value)}
                  placeholder="Ihre Antwort"
                  value={eingabe}
                />
                <button className={TUERKIS} type="submit">
                  Antwort übernehmen
                </button>
              </div>
              {antwort && (
                <p className="mt-2 text-sm font-semibold text-tuerkis-text" role="status">
                  {antwort}
                </p>
              )}
            </form>
          )}
        </div>
      </section>
      <p className="mx-auto mt-3 max-w-[900px] text-center text-sm leading-relaxed text-white/75">
        Der digitale Badberater ist KI-gestützt. Er nennt keine verbindlichen Preise oder Termine – Ihr Festpreisangebot erhalten Sie nach der
        technischen Prüfung vor Ort.
      </p>
    </div>
  );
}

/* ===========================================================================
   Anfrage
=========================================================================== */

export function Leadformular({ imBerater = false, mitAuswahl = false }: { imBerater?: boolean; mitAuswahl?: boolean }) {
  const { projekt, setze, kontakt, setzeKontakt, status, senden } = useStand();
  const id = useId();
  const eigenerFehler = status.art === "fehler" && status.bogen === id;
  const fehler = eigenerFehler ? status.felder : {};
  const zusammen = bausteine(projekt);

  if (status.art === "gesendet") {
    return (
      <div className="rounded-fliese border-l-4 border-tuerkis bg-eis p-5 text-tinte" role="status">
        <p className="kopf text-[1.35rem] text-royal">Vielen Dank – Ihre Anfrage ist bei uns eingegangen.</p>
        <p className="mt-1">Wir melden uns telefonisch, um den Termin für die technische Prüfung vor Ort abzustimmen.</p>
      </div>
    );
  }

  const feld = "min-h-12 w-full rounded-fliese border-2 bg-white px-4 text-tinte focus-visible:border-royal focus-visible:outline-none";
  const rand = (f: Feld) => (fehler[f] ? "border-[#b4232b]" : "border-[#aebccb]");
  const label = "mb-1 block text-sm font-semibold";
  const meldung = "mt-1 text-sm font-semibold text-[#b4232b]";

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void senden(id);
      }}
    >
      {mitAuswahl && (
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor={`${id}-paket`}>
              Badpaket
            </label>
            <select className={`${feld} border-[#aebccb]`} id={`${id}-paket`} onChange={(e) => setze({ paket: e.target.value as PaketId | "" })} value={projekt.paket}>
              <option value="">Noch offen</option>
              {PAKETE.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor={`${id}-groesse`}>
              Größe
            </label>
            <select className={`${feld} border-[#aebccb]`} id={`${id}-groesse`} onChange={(e) => setze({ groesse: e.target.value })} value={projekt.groesse || "Noch nicht bekannt"}>
              {GROESSEN.slice()
                .sort((a, b) => (a === "Noch nicht bekannt" ? -1 : b === "Noch nicht bekannt" ? 1 : 0))
                .map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
            </select>
          </div>
        </div>
      )}

      {mitAuswahl && zusammen.length > 0 && (
        <ul aria-label="Ihre Auswahl" className="mb-4 flex flex-wrap gap-2">
          {zusammen.map((b) => (
            <li className="flex items-center gap-1.5 rounded-fliese bg-eis px-3 py-1.5 text-sm font-semibold text-royal" key={b}>
              <Haken className="h-3.5 w-3.5 text-tuerkis-text" />
              {b}
            </li>
          ))}
        </ul>
      )}

      <div className={`grid gap-3 ${imBerater ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        <div className={imBerater ? "" : "sm:col-span-2"}>
          <label className={label} htmlFor={`${id}-telefon`}>
            Telefonnummer *
          </label>
          <input
            aria-describedby={fehler.telefon ? `${id}-telefon-f` : undefined}
            aria-invalid={Boolean(fehler.telefon)}
            autoComplete="tel"
            className={`${feld} ${rand("telefon")}`}
            id={`${id}-telefon`}
            inputMode="tel"
            onChange={(e) => setzeKontakt({ telefon: e.target.value })}
            type="tel"
            value={kontakt.telefon}
          />
          {fehler.telefon && (
            <p className={meldung} id={`${id}-telefon-f`}>
              {fehler.telefon}
            </p>
          )}
        </div>
        <div>
          <label className={label} htmlFor={`${id}-name`}>
            Vor- und Nachname *
          </label>
          <input
            aria-describedby={fehler.name ? `${id}-name-f` : undefined}
            aria-invalid={Boolean(fehler.name)}
            autoComplete="name"
            className={`${feld} ${rand("name")}`}
            id={`${id}-name`}
            onChange={(e) => setzeKontakt({ name: e.target.value })}
            value={kontakt.name}
          />
          {fehler.name && (
            <p className={meldung} id={`${id}-name-f`}>
              {fehler.name}
            </p>
          )}
        </div>
        <div>
          <label className={label} htmlFor={`${id}-plz`}>
            Postleitzahl *
          </label>
          <input
            aria-describedby={fehler.plz ? `${id}-plz-f` : undefined}
            aria-invalid={Boolean(fehler.plz)}
            autoComplete="postal-code"
            className={`${feld} ${rand("plz")}`}
            id={`${id}-plz`}
            inputMode="numeric"
            maxLength={5}
            onChange={(e) => setzeKontakt({ plz: e.target.value.replace(/\D/g, "").slice(0, 5) })}
            value={kontakt.plz}
          />
          {fehler.plz && (
            <p className={meldung} id={`${id}-plz-f`}>
              {fehler.plz}
            </p>
          )}
        </div>
      </div>

      {/* Fangfeld gegen automatische Einsendungen — für Menschen unsichtbar */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-web`}>Website</label>
        <input autoComplete="off" id={`${id}-web`} onChange={(e) => setzeKontakt({ fangfeld: e.target.value })} tabIndex={-1} value={kontakt.fangfeld} />
      </div>

      <label className="mt-4 flex items-start gap-3 text-sm leading-relaxed text-tinte/85">
        <input
          aria-describedby={fehler.datenschutz ? `${id}-ds-f` : undefined}
          aria-invalid={Boolean(fehler.datenschutz)}
          checked={kontakt.datenschutz}
          className="mt-0.5 h-5 w-5 shrink-0 accent-royal"
          onChange={(e) => setzeKontakt({ datenschutz: e.target.checked })}
          type="checkbox"
        />
        <span>
          Ich habe die{" "}
          <a className="font-semibold text-royal underline underline-offset-2" href={DATENSCHUTZ} rel="noopener" target="_blank">
            Datenschutzhinweise
          </a>{" "}
          gelesen und bin einverstanden, dass meine Angaben zur Bearbeitung meiner Anfrage verwendet werden.
        </span>
      </label>
      {fehler.datenschutz && (
        <p className={meldung} id={`${id}-ds-f`}>
          {fehler.datenschutz}
        </p>
      )}

      {eigenerFehler && (
        <p className="mt-3 border-l-4 border-[#b4232b] bg-[#fdecec] px-4 py-3 text-sm font-semibold text-[#8a1820]" role="alert">
          {status.meldung}
        </p>
      )}

      <button className={`${TUERKIS} mt-4 w-full sm:w-auto`} disabled={status.art === "sendet"} type="submit">
        {status.art === "sendet" ? "Wird gesendet …" : "Mein Festpreisangebot anfragen"} <Pfeil />
      </button>
      <p className="mt-2 text-sm text-tinte/70">
        Kostenlos · Unverbindlich · Keine Kaufverpflichtung ·{" "}
        <a className="underline underline-offset-2" href={TELEFON_LINK}>
          oder anrufen: {TELEFON}
        </a>
      </p>
    </form>
  );
}

/* ===========================================================================
   Bausteine auf der Seite, die den Stand teilen
=========================================================================== */

/** der Sprach-Einstieg im Hero: zum Berater und Live-Gespräch starten */
export function HeroSprechen() {
  const { live, liveStarten, liveBeenden, spielt } = useStand();
  return (
    <button
      aria-label={live === "aus" ? "Sprachberatung starten – digitaler Badberater (KI)" : "Gespräch beenden"}
      className="inline-flex min-h-14 items-center gap-3 rounded-full border-[1.5px] border-white/50 py-1.5 pl-1.5 pr-1.5 text-left text-white transition-colors hover:border-white hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-aqua"
      onClick={() => {
        document.getElementById("beratung")?.scrollIntoView({ behavior: "smooth", block: "start" });
        if (live === "aus") liveStarten();
        else liveBeenden();
      }}
      type="button"
    >
      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full">
        <Image alt="" className="object-cover object-top" fill sizes="44px" src={BILDER.berater.src} />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold leading-tight">{live === "aus" ? "Lieber sprechen?" : "Gespräch beenden"}</span>
        <span className="block text-sm leading-tight text-white/80">
          {live === "aus" ? "Digitaler Badberater (KI)" : spielt ? "Berater spricht …" : "Berater hört zu"}
        </span>
      </span>
      <span className={`ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${live === "aus" ? "bg-tuerkis text-tinte" : "bg-[#a61e27] text-white"}`}>
        {live === "aus" ? <Mikrofon className="h-5 w-5" /> : <Halt />}
      </span>
    </button>
  );
}

export function Paketkarten() {
  const { projekt, paketWaehlen } = useStand();
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {PAKETE.map((p) => {
        const gewaehlt = projekt.paket === p.id;
        return (
          <article
            className={`flex flex-col rounded-karte border-[1.5px] bg-white p-2 shadow-karte transition ${gewaehlt ? "border-tuerkis ring-2 ring-tuerkis" : "border-linie"}`}
            id={`paket-${p.id}`}
            key={p.id}
          >
            <div className="relative aspect-[3/2] overflow-hidden rounded-[16px]">
              <Foto bild={p.bild} sizes="(min-width: 768px) 420px, 100vw" />
              <span className="absolute bottom-2 left-2 rounded-full bg-nacht/80 px-2.5 py-1 text-xs text-white">Beispielbild aus einem RADEX-Projekt</span>
            </div>
            <div className="flex flex-1 flex-col px-3 pb-3 pt-5 sm:px-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="kopf text-[1.75rem] text-royal">{p.name}</h3>
                <span className="rounded-full bg-eis px-3 py-1 text-sm font-semibold text-royal">Beispielgröße {p.groesse}</span>
              </div>
              {/* zwei Zeilen Platz, damit die Preise der drei Karten auf einer Höhe stehen */}
              <p className="mt-1 text-leise md:min-h-[3.2rem]">{p.claim}</p>

              <div className="mt-5">
                {!PREISE_FREIGEGEBEN && <span className="block text-sm font-medium text-leise">Beispielpreis ab</span>}
                <span className="kopf ziffern block text-[2.6rem] font-extrabold leading-none text-royal">{euro(p.preis)}</span>
              </div>

              <ul className="mt-5 space-y-2.5 border-t border-linie pt-5">
                {p.ausstattung.map((a) => (
                  <li className="flex items-start gap-2.5" key={a}>
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-tuerkis/20 text-tuerkis-text">
                      <Haken className="h-3 w-3" />
                    </span>
                    {a}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm leading-relaxed text-leise">Erforderliche Sanitär- und Elektroarbeiten nach Prüfung im Festpreis.</p>

              <div className="mt-auto pt-6">
                <button className={`${TUERKIS} w-full`} onClick={() => paketWaehlen(p.id)} type="button">
                  {gewaehlt ? "Ausgewählt – weiter im Berater" : p.knopf} <Pfeil />
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function Erweiterungen() {
  const { projekt, extraUmschalten } = useStand();
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {EXTRAS.map((e) => {
        const gewaehlt = projekt.extras.includes(e.label);
        return (
          <button
            aria-pressed={gewaehlt}
            className={`flex flex-col rounded-karte border-[1.5px] bg-white p-2 text-left transition focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-royal ${
              gewaehlt ? "border-tuerkis ring-2 ring-tuerkis" : "border-linie hover:shadow-karte"
            }`}
            key={e.label}
            onClick={() => extraUmschalten(e.label)}
            type="button"
          >
            <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-[16px]">
              <Foto bild={e.bild} sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw" />
            </span>
            <span className="flex flex-1 flex-col px-2.5 pb-2.5 pt-4">
              <span className="kopf text-[1.2rem] text-royal">{e.label}</span>
              <span className="mt-1 text-leise">{e.text}</span>
              <span className={`mt-auto inline-flex items-center gap-2 pt-4 font-semibold ${gewaehlt ? "text-tuerkis-text" : "text-royal"}`}>
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border-[1.5px] ${gewaehlt ? "border-tuerkis bg-tuerkis text-tinte" : "border-royal bg-white"}`}
                >
                  {gewaehlt && <Haken className="h-3 w-3" />}
                </span>
                {gewaehlt ? "Hinzugefügt" : "Hinzufügen"}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
