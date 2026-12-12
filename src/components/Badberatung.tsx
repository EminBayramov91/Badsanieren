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

const PILLE =
  "inline-flex min-h-12 items-center justify-between gap-3 rounded-xl border border-white/25 bg-white/10 px-4 text-left font-semibold text-white backdrop-blur-sm transition hover:border-tuerkis hover:bg-white/20 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tuerkis";

const RAND =
  "inline-flex min-h-12 items-center justify-center rounded-xl border border-white/30 px-5 font-semibold text-white transition hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tuerkis";

/* ===========================================================================
   Der Monitor (SalesSlider_Referenz.png, LiveBeratung_Referenz.png)
=========================================================================== */

const HINTERGRUENDE: Bild[] = Array.from(new Map(Object.values(HINTERGRUND).map((b) => [b.src, b])).values());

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
    <div className="bs-frage-spaet grid gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap">
      {werte.map((w) => {
        const gewaehlt = projekt[feld] === w;
        return (
          <button
            aria-pressed={gewaehlt}
            className={`${PILLE} ${gewaehlt ? "border-tuerkis bg-tuerkis/25" : ""}`}
            key={w}
            onClick={() => {
              const neu = { ...projekt, [feld]: w };
              setze({ [feld]: w } as Partial<Projekt>);
              weiterNach(nach, neu);
            }}
            type="button"
          >
            {w}
            {gewaehlt ? <Haken className="h-4 w-4 text-tuerkis" /> : <Pfeil className="h-4 w-4 opacity-70" />}
          </button>
        );
      })}
    </div>
  );
}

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
      className={`group relative isolate flex min-h-[118px] w-full items-end overflow-hidden rounded-2xl border-2 text-left text-white shadow-[0_10px_30px_rgb(0_0_0/0.25)] transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tuerkis sm:min-h-[150px] lg:min-h-[176px] ${
        gewaehlt ? "border-tuerkis" : "border-white/70 hover:border-tuerkis"
      }`}
      onClick={onClick}
      type="button"
    >
      <Foto bild={bild} className="-z-10 transition-transform duration-700 group-hover:scale-105" sizes="(min-width: 1024px) 300px, 50vw" />
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-nacht/90 via-nacht/30 to-transparent" />
      <span className="flex w-full items-end justify-between gap-2 p-3 sm:p-4">
        <span>
          <span className="block text-base font-extrabold leading-tight sm:text-lg">{titel}</span>
          {text && <span className="mt-0.5 block text-xs text-white/85 sm:text-[0.8rem]">{text}</span>}
          {zusatz && <span className="mt-1 block text-xs font-bold text-aqua">{zusatz}</span>}
        </span>
        {gewaehlt ? (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tuerkis text-tinte">
            <Haken />
          </span>
        ) : (
          <Pfeil className="h-6 w-6 shrink-0" />
        )}
      </span>
    </button>
  );
}

const FORTSCHRITT: Schritt[] = ["umfang", "groesse", "paket", "extras", "grundriss", "zeit", "anfrage"];

function Fortschritt({ schritt }: { schritt: Schritt }) {
  const stelle = schritt === "zusammenfassung" ? FORTSCHRITT.length - 1 : FORTSCHRITT.indexOf(schritt);
  return (
    <div aria-label={`Schritt ${stelle + 1} von ${FORTSCHRITT.length}`} className="flex items-center" role="img">
      {FORTSCHRITT.map((s, i) => (
        <span className="flex items-center" key={s}>
          {i > 0 && <span className={`h-[3px] w-3 sm:w-5 ${i <= stelle ? "bg-tuerkis" : "bg-white/30"}`} />}
          <span
            className={`block rounded-full transition-all ${
              i === stelle ? "h-4 w-4 bg-tuerkis ring-4 ring-tuerkis/25" : i < stelle ? "h-2.5 w-2.5 bg-tuerkis" : "h-2.5 w-2.5 bg-white/45"
            }`}
          />
        </span>
      ))}
    </div>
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

  return (
    <div className="mx-auto w-full max-w-[1320px]">
      <section
        aria-labelledby={frageId}
        className="relative rounded-[26px] bg-gradient-to-b from-[#24324a] to-[#0f1828] p-[7px] shadow-[0_40px_80px_-30px_rgb(6_31_61/0.75),0_2px_0_rgb(255_255_255/0.08)_inset] sm:p-[10px]"
      >
        <div className="relative overflow-clip rounded-[18px] bg-nacht">
          {/* Bild — auf dem Telefon über der Frage, ab Tablet hinter allem */}
          <div className="relative aspect-[16/10] md:absolute md:inset-0 md:aspect-auto">
            {HINTERGRUENDE.map((b) => (
              <div aria-hidden={b.src !== aktiv} className="bs-bild absolute inset-0" data-aktiv={b.src === aktiv} key={b.src}>
                <Foto bild={b} sizes="(min-width: 1320px) 1300px, 100vw" />
              </div>
            ))}
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-nacht via-transparent to-nacht/30 md:from-nacht/95 md:via-nacht/35 md:to-nacht/25" />
            <span aria-hidden="true" className="absolute inset-0 hidden bg-gradient-to-r from-nacht/60 via-transparent to-transparent md:block" />

            <div className="absolute left-3 top-3 flex items-center gap-2 rounded-xl bg-white/95 px-3 py-2 shadow-lg sm:left-5 sm:top-5 sm:px-4">
              <span className="text-lg font-extrabold leading-none tracking-tight text-royal sm:text-xl">
                badsanieren<span className="text-tuerkis">.</span>
              </span>
              <span className="hidden border-l border-linie pl-2 text-[0.7rem] font-bold uppercase tracking-wider text-tinte/70 sm:inline">
                Digitale Badberatung
              </span>
            </div>

            <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-nacht/75 py-1 pl-1 pr-3 backdrop-blur md:hidden">
              <span className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-white/80">
                <Image alt="" className="object-cover object-top" fill sizes="40px" src={BILDER.berater.src} />
              </span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <span className="h-2 w-2 rounded-full bg-[#3ccf6e]" />
                Virtueller Badberater (KI)
              </span>
            </div>
          </div>

          <div className="relative grid gap-5 px-4 pb-5 pt-4 md:min-h-[560px] md:grid-cols-[minmax(170px,20%)_1fr] md:items-end md:gap-8 md:px-8 md:pb-6 md:pt-[100px] lg:px-10">
            <figure className="relative hidden overflow-hidden rounded-[22px] border-2 border-white/85 shadow-[0_18px_40px_rgb(0_0_0/0.35)] md:block md:aspect-[4/5]">
              <Image alt={BILDER.berater.alt} className="object-cover object-top" fill sizes="260px" src={BILDER.berater.src} />
              <figcaption className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-xl bg-nacht/80 px-3 py-2 text-[0.78rem] font-semibold text-white backdrop-blur">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3ccf6e] opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#3ccf6e]" />
                </span>
                Virtueller Badberater (KI)
              </figcaption>
            </figure>

            <div className="min-w-0" key={`${schritt}-${reparatur}`}>
              <div className="bs-frage relative mb-4 max-w-[980px] rounded-2xl border border-white/20 bg-[#0c2a55]/85 px-4 py-3 shadow-[0_12px_30px_rgb(0_0_0/0.3)] backdrop-blur-md sm:px-6 sm:py-4">
                <div className="flex items-center gap-4">
                  <Welle className="hidden shrink-0 text-tuerkis sm:flex" spielt={spielt} />
                  <span aria-hidden="true" className="hidden h-8 w-px bg-white/20 sm:block" />
                  <h3 className="display text-[1.3rem] leading-snug text-white sm:text-[1.6rem] xl:text-[1.85rem]" id={frageId}>
                    {reparatur ? "Wir sind auf umfassende Badsanierungen spezialisiert." : FRAGEN[schritt]}
                  </h3>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-white/85 sm:pl-[88px]">{reparatur ? REPARATUR : SAETZE[schritt]}</p>
                <span aria-hidden="true" className="absolute -bottom-[9px] left-10 hidden h-4 w-4 rotate-45 border-b border-r border-white/20 bg-[#0c2a55]/85 md:block" />
              </div>

              {reparatur && (
                <div className="bs-frage-spaet flex flex-wrap gap-3">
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
                  <button className={RAND} onClick={() => setReparatur(false)} type="button">
                    Zurück
                  </button>
                </div>
              )}

              {!reparatur && schritt === "umfang" && (
                <div className="bs-frage-spaet grid gap-3 sm:grid-cols-3">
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
                <div className="bs-frage-spaet">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
                        text={`${p.claim} ${p.groesse}`}
                        titel={p.name}
                        zusatz={preiszeile(p.preis)}
                      />
                    ))}
                  </div>
                  <button
                    className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-white/85 underline underline-offset-4 hover:text-white"
                    onClick={() => {
                      setze({ paket: "" });
                      weiterNach("paket");
                    }}
                    type="button"
                  >
                    Noch offen – weiter
                  </button>
                </div>
              )}

              {!reparatur && schritt === "extras" && (
                <div className="bs-frage-spaet">
                  <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
                    {EXTRAS.map((e) => (
                      <Bildkarte bild={e.bild} gewaehlt={projekt.extras.includes(e.label)} key={e.label} onClick={() => extraUmschalten(e.label)} text={e.text} titel={e.label} />
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button className={RAND} onClick={zurueck} type="button">
                      Zurück
                    </button>
                    <button className={TUERKIS} onClick={() => weiterNach("extras")} type="button">
                      {projekt.extras.length ? "Auswahl übernehmen" : "Weiter ohne Erweiterung"} <Pfeil />
                    </button>
                  </div>
                </div>
              )}

              {!reparatur && schritt === "grundriss" && <Antworten feld="grundriss" nach="grundriss" werte={GRUNDRISSE} />}
              {!reparatur && schritt === "zeit" && <Antworten feld="zeit" nach="zeit" werte={ZEITEN} />}

              {!reparatur && schritt === "zusammenfassung" && (
                <div className="bs-frage-spaet">
                  <ul className="flex flex-wrap gap-2">
                    {bausteine(projekt).map((b) => (
                      <li className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold text-white backdrop-blur" key={b}>
                        <Haken className="h-3.5 w-3.5 text-tuerkis" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button className={RAND} onClick={zurueck} type="button">
                      Zurück
                    </button>
                    <button className={TUERKIS} onClick={() => weiter("anfrage")} type="button">
                      Festpreisangebot anfragen <Pfeil />
                    </button>
                  </div>
                </div>
              )}

              {!reparatur && schritt === "anfrage" && (
                <div className="bs-frage-spaet">
                  <Leadformular dunkel />
                </div>
              )}

              {!reparatur && kannZurueck && ["groesse", "paket", "grundriss", "zeit"].includes(schritt) && (
                <button className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-white/85 hover:text-white" onClick={zurueck} type="button">
                  <Pfeil className="h-4 w-4 rotate-180" /> Zurück
                </button>
              )}
            </div>
          </div>

          {/* untere Leiste */}
          <div className="relative border-t border-white/10 bg-[#0a2448]/95 px-3 py-3 backdrop-blur sm:px-6">
            <div className="flex items-center gap-3 sm:gap-5">
              {live === "aus" ? (
                TON_DA && <button
                  aria-label={ton ? "Berater stumm schalten" : "Berater anhören"}
                  aria-pressed={ton}
                  className={`flex min-h-12 shrink-0 items-center gap-2 rounded-xl border px-3 text-white transition hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tuerkis ${
                    ton ? "border-tuerkis bg-tuerkis/15" : "border-white/30"
                  }`}
                  onClick={tonUmschalten}
                  type="button"
                >
                  <Lautsprecher an={ton} />
                  <span aria-hidden="true" className="hidden text-sm font-semibold xl:inline">
                    {ton ? "Ton aus" : "Berater anhören"}
                  </span>
                </button>
              ) : (
                <span className="flex min-h-12 shrink-0 items-center gap-2 rounded-xl border border-[#3ccf6e]/60 bg-[#3ccf6e]/10 px-3 text-sm font-semibold text-white">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3ccf6e] opacity-60 motion-reduce:animate-none" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#3ccf6e]" />
                  </span>
                  <span className="hidden sm:inline">{live === "verbindet" ? "Verbinde …" : spielt ? "Berater spricht" : "Berater hört zu"}</span>
                </span>
              )}
              <div className="hidden sm:block">
                <Fortschritt schritt={schritt} />
              </div>
              <span aria-hidden="true" className="hidden h-10 w-px bg-white/15 lg:block" />
              {live === "aus" ? (
                <button
                  aria-expanded={panel}
                  className="group ml-auto flex min-h-12 items-center gap-3 text-white sm:mx-auto"
                  onClick={() => setPanel((p) => !p)}
                  type="button"
                >
                  <span className="bs-puls flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-tuerkis to-[#00988f] text-white shadow-[0_8px_24px_rgb(0_189_181/0.5)] transition group-hover:scale-105 sm:h-14 sm:w-14">
                    <Mikrofon className="h-6 w-6 sm:h-7 sm:w-7" />
                  </span>
                  <span className="text-sm font-semibold sm:text-base">Sprechen statt klicken</span>
                </button>
              ) : (
                <button className="group ml-auto flex min-h-12 items-center gap-3 text-white sm:mx-auto" onClick={liveBeenden} type="button">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#d9363e] text-white shadow-[0_8px_24px_rgb(217_54_62/0.45)] transition group-hover:scale-105 sm:h-14 sm:w-14">
                    <svg aria-hidden="true" className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                      <rect height="10" rx="2" width="10" x="7" y="7" />
                    </svg>
                  </span>
                  <span className="text-sm font-semibold sm:text-base">Gespräch beenden</span>
                </button>
              )}
              <Welle className="hidden text-white/70 lg:flex" spielt={spielt} />
              <button
                aria-expanded={tippen}
                className="hidden min-h-12 shrink-0 items-center gap-2 rounded-xl border border-white/30 px-3 text-sm font-semibold text-white transition hover:bg-white/10 md:inline-flex"
                onClick={() => setTippen((t) => !t)}
                type="button"
              >
                <Tastatur /> Lieber tippen?
              </button>
            </div>
            {liveFehler && (
              <p className="mt-2 text-center text-sm font-semibold text-aqua" role="alert">
                {liveFehler}
              </p>
            )}
            <div className="mt-2 flex items-center justify-center gap-4 sm:hidden">
              <Fortschritt schritt={schritt} />
            </div>

            {panel && live === "aus" && (
              <div className="mx-auto mt-3 max-w-[780px] rounded-xl bg-white/10 p-3 sm:p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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
                  <p className="text-xs leading-relaxed text-white/85">
                    Ihr Gesprächspartner ist ein KI-Berater. Für das Gespräch fragt Ihr Browser nach dem Mikrofon; Ihre Sprache wird dafür
                    von ElevenLabs verarbeitet. Abschicken können nur Sie selbst. Mehr in den{" "}
                    <a className="font-semibold underline underline-offset-2" href={DATENSCHUTZ} rel="noopener" target="_blank">
                      Datenschutzhinweisen
                    </a>
                    .
                  </p>
                </div>
                <button className="mt-3 text-sm font-semibold text-white/85 underline underline-offset-4 md:hidden" onClick={() => setTippen(true)} type="button">
                  Lieber tippen?
                </button>
              </div>
            )}

            {(tippen || live === "an") && (
              <form
                className="mx-auto mt-3 max-w-[780px] rounded-xl bg-white/10 p-3"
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
                <label className="block text-sm font-semibold text-white" htmlFor={`${frageId}-eingabe`}>
                  {live === "an" ? "Oder schreiben Sie dem Berater:" : "Ihre Antwort – zum Beispiel „Komplettbad, etwa 6 qm, Komfort“"}
                </label>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    className="min-h-12 flex-1 rounded-xl border border-white/30 bg-white px-4 text-tinte placeholder:text-tinte/50 focus-visible:outline-3 focus-visible:outline-tuerkis"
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
                  <p className="mt-2 text-sm text-aqua" role="status">
                    {antwort}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </section>
      <p className="mx-auto mt-3 max-w-[900px] text-center text-xs leading-relaxed text-white/70">
        Der digitale Badberater ist KI-gestützt. Er nennt keine verbindlichen Preise oder Termine – Ihr Festpreisangebot erhalten Sie nach der
        technischen Prüfung vor Ort.
      </p>
    </div>
  );
}

/* ===========================================================================
   Anfrage
=========================================================================== */

export function Leadformular({ dunkel = false, mitAuswahl = false }: { dunkel?: boolean; mitAuswahl?: boolean }) {
  const { projekt, setze, kontakt, setzeKontakt, status, senden, zurueck } = useStand();
  const id = useId();
  const eigenerFehler = status.art === "fehler" && status.bogen === id;
  const fehler = eigenerFehler ? status.felder : {};
  const zusammen = bausteine(projekt);

  if (status.art === "gesendet") {
    return (
      <div className={`rounded-2xl p-5 ${dunkel ? "bg-white/10 text-white" : "border border-linie bg-eis text-tinte"}`} role="status">
        <p className="text-lg font-extrabold">Vielen Dank – Ihre Anfrage ist bei uns eingegangen.</p>
        <p className="mt-1 text-sm opacity-90">Wir melden uns telefonisch, um den Termin für die technische Prüfung vor Ort abzustimmen.</p>
      </div>
    );
  }

  const feld = dunkel
    ? "min-h-12 w-full rounded-xl border bg-white px-4 text-tinte focus-visible:outline-3 focus-visible:outline-tuerkis"
    : "min-h-12 w-full rounded-xl border bg-white px-4 text-tinte focus-visible:outline-3 focus-visible:outline-royal";
  const rand = (f: Feld) => (fehler[f] ? "border-[#d9363e] ring-2 ring-[#d9363e]/30" : dunkel ? "border-white/40" : "border-[#aebccb]");
  const label = `mb-1 block text-sm font-bold ${dunkel ? "text-white" : "text-tinte"}`;
  const meldung = `mt-1 text-sm font-semibold ${dunkel ? "text-aqua" : "text-[#b4232b]"}`;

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
            <li className="flex items-center gap-1.5 rounded-full bg-eis px-3 py-1.5 text-sm font-semibold text-royal" key={b}>
              <Haken className="h-3.5 w-3.5 text-tuerkis" />
              {b}
            </li>
          ))}
        </ul>
      )}

      <div className={`grid gap-3 ${dunkel ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        <div className={dunkel ? "" : "sm:col-span-2"}>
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

      <label className={`mt-4 flex items-start gap-3 text-sm leading-relaxed ${dunkel ? "text-white/90" : "text-tinte/85"}`}>
        <input
          aria-describedby={fehler.datenschutz ? `${id}-ds-f` : undefined}
          aria-invalid={Boolean(fehler.datenschutz)}
          checked={kontakt.datenschutz}
          className="mt-0.5 h-5 w-5 shrink-0 accent-tuerkis"
          onChange={(e) => setzeKontakt({ datenschutz: e.target.checked })}
          type="checkbox"
        />
        <span>
          Ich habe die{" "}
          <a className="font-bold underline underline-offset-2" href={DATENSCHUTZ} rel="noopener" target="_blank">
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
        <p className={`mt-3 rounded-xl px-4 py-3 text-sm font-semibold ${dunkel ? "bg-white/10 text-aqua" : "bg-[#fdecec] text-[#9b1c24]"}`} role="alert">
          {status.meldung}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {dunkel && (
          <button className={RAND} onClick={zurueck} type="button">
            Zurück
          </button>
        )}
        <button className={TUERKIS} disabled={status.art === "sendet"} type="submit">
          {status.art === "sendet" ? "Wird gesendet …" : "Mein Festpreisangebot anfragen"} <Pfeil />
        </button>
      </div>
      <p className={`mt-2 text-xs ${dunkel ? "text-white/75" : "text-tinte/70"}`}>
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
    <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-2 pr-4 backdrop-blur-md">
      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 border-white/80">
        <Image alt="" className="object-cover object-top" fill sizes="56px" src={BILDER.berater.src} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold text-white">Digitaler Badberater</span>
        <span className="block text-xs leading-snug text-white/80">
          {live === "an" ? (spielt ? "Spricht gerade …" : "Hört zu – sprechen Sie einfach") : "KI-gestützt · Ihr Browser fragt nach dem Mikrofon"}
        </span>
      </span>
      <button
        aria-label={live === "aus" ? "Sprachberatung starten" : "Gespräch beenden"}
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-aqua ${
          live === "aus" ? "bs-puls bg-tuerkis" : "bg-[#d9363e]"
        }`}
        onClick={() => {
          document.getElementById("beratung")?.scrollIntoView({ behavior: "smooth", block: "start" });
          if (live === "aus") liveStarten();
          else liveBeenden();
        }}
        type="button"
      >
        {live === "aus" ? (
          <Mikrofon className="h-6 w-6" />
        ) : (
          <svg aria-hidden="true" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
            <rect height="10" rx="2" width="10" x="7" y="7" />
          </svg>
        )}
      </button>
    </div>
  );
}

export function Paketkarten() {
  const { projekt, paketWaehlen } = useStand();
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {PAKETE.map((p, i) => {
        const gewaehlt = projekt.paket === p.id;
        return (
          <article
            className={`relative flex flex-col overflow-hidden rounded-3xl border bg-white shadow-[0_24px_50px_-30px_rgb(8_46_83/0.45)] transition ${
              gewaehlt ? "border-tuerkis ring-4 ring-tuerkis/30" : "border-linie"
            }`}
            id={`paket-${p.id}`}
            key={p.id}
          >
            {i === 1 && (
              <span className="absolute right-4 top-4 z-10 rounded-full bg-royal px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                Beliebt
              </span>
            )}
            <div className="relative aspect-[3/2]">
              <Foto bild={p.bild} sizes="(min-width: 768px) 420px, 100vw" />
              <span className="absolute bottom-3 left-3 rounded-md bg-nacht/70 px-2 py-1 text-[0.7rem] font-semibold text-white backdrop-blur">
                Beispielbild aus einem RADEX-Projekt
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="display text-2xl text-royal">{p.name}</h3>
                <span className="text-sm font-bold text-tinte/70">Beispielgröße {p.groesse}</span>
              </div>
              <p className="mt-1 font-semibold">{p.claim}</p>
              <div className="mt-5 border-y border-linie py-4">
                {!PREISE_FREIGEGEBEN && <span className="block text-xs font-bold uppercase tracking-wider text-tinte/60">Beispielpreis ab</span>}
                <span className="display block text-[2.4rem] leading-none text-royal">{euro(p.preis)}</span>
              </div>
              <ul className="mt-5 space-y-2.5">
                {p.ausstattung.map((a) => (
                  <li className="flex items-start gap-2.5" key={a}>
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-tuerkis/15 text-[#00857f]">
                      <Haken className="h-3.5 w-3.5" />
                    </span>
                    {a}
                  </li>
                ))}
                <li className="flex items-start gap-2.5 text-sm text-tinte/80">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-tuerkis/15 text-[#00857f]">
                    <Haken className="h-3.5 w-3.5" />
                  </span>
                  Erforderliche Sanitär- und Elektroarbeiten nach Prüfung im Festpreis
                </li>
              </ul>
              <button className={`${TUERKIS} mt-7 w-full`} onClick={() => paketWaehlen(p.id)} type="button">
                {gewaehlt ? "Ausgewählt – weiter im Berater" : p.knopf} <Pfeil />
              </button>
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
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {EXTRAS.map((e) => {
        const gewaehlt = projekt.extras.includes(e.label);
        return (
          <button
            aria-pressed={gewaehlt}
            className={`group overflow-hidden rounded-2xl border-2 bg-white text-left shadow-[0_18px_40px_-28px_rgb(8_46_83/0.5)] transition focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-royal ${
              gewaehlt ? "border-tuerkis" : "border-transparent hover:border-tuerkis/60"
            }`}
            key={e.label}
            onClick={() => extraUmschalten(e.label)}
            type="button"
          >
            <span className="relative block aspect-[4/3]">
              <Foto bild={e.bild} className="transition-transform duration-700 group-hover:scale-105" sizes="(min-width: 1024px) 300px, 50vw" />
            </span>
            <span className="flex items-start justify-between gap-2 p-4">
              <span>
                <span className="block font-extrabold leading-tight">{e.label}</span>
                <span className="mt-1 block text-sm text-tinte/75">{e.text}</span>
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
                  gewaehlt ? "border-tuerkis bg-tuerkis text-tinte" : "border-linie text-transparent"
                }`}
              >
                <Haken />
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
