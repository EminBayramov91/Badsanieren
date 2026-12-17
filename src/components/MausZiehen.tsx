"use client";

import { useEffect, useRef, type DragEvent as ReactDragEvent, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type WheelEvent as ReactWheelEvent } from "react";

/* ---------------------------------------------------------------------------
   Karussells mit der Maus ziehen

   Ziehen ist dasselbe wie der Pfeil: Nach ein paar Zentimetern Weg wird der
   Pfeil des Karussells gedrückt, genau einmal je Zug. Das Band folgt der Maus
   nicht, damit es nur eine Bewegung gibt und nichts zurückspringt. Waagerechtes
   Scrollen mit Touchpad oder Umschalt und Mausrad zählt genauso: eine Geste,
   ein Pfeil. Den Finger auf dem Touchscreen hält scroll-snap-stop in
   globals.css am nächsten Slide an.

   MausZiehen   steht einmal im Layout und gilt für jedes waagerecht
                scrollende Band der Website, auch für künftige. Die Pfeile
                tragen data-pfeil="-1" und data-pfeil="1".
   useWischen   ist für Slider, die ihr Bild umschalten statt zu scrollen.

   Wer zieht, klickt nicht: Der Klick nach dem Loslassen wird geschluckt,
   sonst öffnet sich der Link unter dem Zeiger.
--------------------------------------------------------------------------- */

type Schritt = 1 | -1;

const AB_HIER_GEZOGEN = 6;
const AB_HIER_GEBLAETTERT = 40;

const ruhig = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- Touchpad: eine Geste, ein Schritt ---------------- */

const PAUSE = 160;
const SPERRE = 520;

type Rad = Pick<WheelEvent, "deltaX" | "deltaY" | "deltaMode" | "shiftKey">;

/** Macht aus dem Strom der Rad-Ereignisse Schritte: 1 oder -1 genau einmal je
    Geste, 0 für den Rest samt Nachlauf, null für senkrechtes Scrollen. */
function neueGeste() {
  let zuletzt = 0;
  let senkrecht = 0;
  let geschritten = 0;
  let richtung = 0;
  let tief = 0;
  let summe = 0;
  return (e: Rad): Schritt | 0 | null => {
    const jetzt = performance.now();
    const faktor = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
    const x = (e.deltaX || (e.shiftKey ? e.deltaY : 0)) * faktor;
    const y = e.shiftKey ? 0 : e.deltaY * faktor;
    if (Math.abs(x) <= Math.abs(y)) {
      senkrecht = jetzt;
      return null;
    }
    if (jetzt - senkrecht < PAUSE) return 0;
    const kraft = Math.abs(x);
    /* Nachlauf wird nur schwächer. Kommt wieder Kraft oder dreht die Richtung, ist es eine neue Geste. */
    const neu = jetzt - zuletzt > PAUSE || (richtung && jetzt - geschritten > SPERRE && (kraft > tief * 2.5 + 15 || (Math.sign(x) !== richtung && kraft > 8)));
    zuletzt = jetzt;
    if (neu) {
      richtung = 0;
      summe = 0;
    }
    if (richtung) {
      tief = jetzt - geschritten < SPERRE ? kraft : Math.min(tief, kraft);
      return 0;
    }
    summe += x;
    if (Math.abs(summe) < 12) return 0;
    richtung = Math.sign(summe);
    geschritten = jetzt;
    tief = kraft;
    return richtung as Schritt;
  };
}

/* ---------------- Bänder, die scrollen ---------------- */

function bandUnter(ziel: EventTarget | null): HTMLElement | null {
  if (!(ziel instanceof Element) || ziel.closest("input, textarea, select, [contenteditable]")) return null;
  for (let el: Element | null = ziel; el && el !== document.body; el = el.parentElement) {
    if (!(el instanceof HTMLElement) || el.scrollWidth <= el.clientWidth + 4) continue;
    const stil = getComputedStyle(el);
    if (!/auto|scroll/.test(stil.overflowX)) continue;
    /* Fenster, die auch senkrecht scrollen, und Tabellen bleiben, wie sie sind */
    if (/auto|scroll/.test(stil.overflowY) && el.scrollHeight > el.clientHeight + 24) continue;
    return el.querySelector("table") ? null : el;
  }
  return null;
}

/** Slides rasten ein. Leisten zum Auswählen (Themen, Vorschaubilder) nicht, sie lassen sich frei schieben. */
const hatSlides = (band: HTMLElement) => band.classList.contains("snap-mandatory") && !band.closest("nav");

/** Der Pfeil dieses Karussells: über aria-controls oder im selben Rahmen */
function pfeil(band: HTMLElement, um: Schritt): HTMLElement | null {
  const suche = `[data-pfeil="${um}"]`;
  const benannt = band.id && document.querySelector<HTMLElement>(`${suche}[aria-controls="${CSS.escape(band.id)}"]`);
  if (benannt) return benannt;
  for (let el = band.parentElement; el && el.querySelectorAll(".snap-mandatory").length === 1; el = el.parentElement) {
    const knopf = el.querySelector<HTMLElement>(suche);
    if (knopf) return knopf;
  }
  return null;
}

function blaettereBand(band: HTMLElement, um: Schritt) {
  const knopf = pfeil(band, um);
  if (knopf) return knopf.click();
  /* Karten ohne Pfeile: zum nächsten Einrastpunkt, wie ein Pfeil es täte */
  const rand = parseFloat(getComputedStyle(band).scrollPaddingLeft) || 0;
  const links = band.getBoundingClientRect().left;
  const stellen = [...band.children]
    .filter((el) => el.getAttribute("aria-hidden") !== "true")
    .map((el) => el.getBoundingClientRect().left - links + band.scrollLeft - rand);
  const ziel = um === 1 ? stellen.find((s) => s > band.scrollLeft + 8) : stellen.findLast((s) => s < band.scrollLeft - 8);
  if (ziel !== undefined) band.scrollTo({ left: ziel, behavior: ruhig() ? "instant" : "smooth" });
}

interface Zug {
  band: HTMLElement;
  x: number;
  scroll: number;
  slides: boolean;
  zieht: boolean;
  geblaettert: boolean;
}

export function MausZiehen() {
  useEffect(() => {
    let zug: Zug | null = null;
    let schlucken = false;

    const gesten = new Map<HTMLElement, (e: WheelEvent) => void>();
    /** Nur Karussells hören auf das Rad, damit die Seite flüssig scrollt */
    const hoereRad = (el: HTMLElement, istBand: boolean) => {
      if (gesten.has(el)) return;
      const geste = neueGeste();
      const rad = (e: WheelEvent) => {
        if (e.ctrlKey || (istBand && el.scrollWidth <= el.clientWidth + 4)) return;
        const um = geste(e);
        if (um === null) return;
        e.preventDefault();
        if (um && istBand && !zug?.zieht) blaettereBand(el, um);
      };
      gesten.set(el, rad);
      el.addEventListener("wheel", rad, { passive: false });
    };

    const zeigeHand = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || zug || !(e.target instanceof Element)) return;
      const wischbar = e.target.closest<HTMLElement>("[data-wischbar]");
      if (wischbar) hoereRad(wischbar, false);
      const band = bandUnter(e.target);
      if (!band) return void e.target.closest("[data-ziehbar]")?.removeAttribute("data-ziehbar");
      band.dataset.ziehbar = "";
      if (hatSlides(band)) hoereRad(band, true);
    };

    const runter = (e: PointerEvent) => {
      schlucken = false;
      if (e.pointerType !== "mouse" || e.button !== 0 || e.defaultPrevented) return;
      const band = bandUnter(e.target);
      if (band) zug = { band, x: e.clientX, scroll: band.scrollLeft, slides: hatSlides(band), zieht: false, geblaettert: false };
    };

    const bewege = (e: PointerEvent) => {
      if (!zug) return;
      const weg = e.clientX - zug.x;
      if (!zug.zieht) {
        if (Math.abs(weg) < AB_HIER_GEZOGEN) return;
        zug.zieht = true;
        zug.band.setPointerCapture(e.pointerId);
        zug.band.dataset.zieht = "";
      }
      if (!zug.slides) {
        zug.band.scrollTo({ left: zug.scroll - weg, behavior: "instant" });
      } else if (!zug.geblaettert && Math.abs(weg) >= AB_HIER_GEBLAETTERT) {
        zug.geblaettert = true;
        blaettereBand(zug.band, weg < 0 ? 1 : -1);
      }
    };

    const los = () => {
      if (zug?.zieht) {
        schlucken = true;
        window.setTimeout(() => (schlucken = false), 80);
        delete zug.band.dataset.zieht;
      }
      zug = null;
    };

    const klick = (e: MouseEvent) => {
      /* der gedrückte Pfeil ist kein Klick der Maus */
      if (!schlucken || !e.isTrusted) return;
      schlucken = false;
      e.preventDefault();
      e.stopPropagation();
    };
    /* sonst zieht der Browser das Bild oder markiert den Text */
    const lass = (e: Event) => {
      if (zug) e.preventDefault();
    };

    document.addEventListener("pointerover", zeigeHand);
    document.addEventListener("pointerdown", runter);
    document.addEventListener("pointermove", bewege);
    document.addEventListener("pointerup", los);
    document.addEventListener("pointercancel", los);
    document.addEventListener("dragstart", lass);
    document.addEventListener("selectstart", lass);
    window.addEventListener("click", klick, true);
    return () => {
      document.removeEventListener("pointerover", zeigeHand);
      document.removeEventListener("pointerdown", runter);
      document.removeEventListener("pointermove", bewege);
      document.removeEventListener("pointerup", los);
      document.removeEventListener("pointercancel", los);
      document.removeEventListener("dragstart", lass);
      document.removeEventListener("selectstart", lass);
      gesten.forEach((rad, el) => el.removeEventListener("wheel", rad));
      window.removeEventListener("click", klick, true);
    };
  }, []);
  return null;
}

/* ---------------- Slider, die umschalten ---------------- */

/** Griffe für das Bild: {...useWischen(um => …)}, mit derselben Funktion wie
    die Pfeile. Nicht ziehen: [data-nicht-ziehen]. */
export function useWischen(blaettere: (um: Schritt) => void) {
  const start = useRef<number | null>(null);
  const gezogen = useRef(false);
  const geblaettert = useRef(false);
  const geste = useRef<ReturnType<typeof neueGeste> | null>(null);

  const los = (e: ReactPointerEvent<HTMLElement>) => {
    start.current = null;
    delete e.currentTarget.dataset.zieht;
  };

  return {
    "data-wischbar": "",
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      gezogen.current = false;
      geblaettert.current = false;
      if (e.pointerType !== "mouse" || e.button !== 0 || (e.target as Element).closest("input, [data-nicht-ziehen]")) return;
      start.current = e.clientX;
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      if (start.current === null) return;
      const weg = e.clientX - start.current;
      if (!gezogen.current) {
        if (Math.abs(weg) < AB_HIER_GEZOGEN) return;
        if (!e.buttons) return void (start.current = null);
        gezogen.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.dataset.zieht = "";
      }
      if (geblaettert.current || Math.abs(weg) < AB_HIER_GEBLAETTERT) return;
      geblaettert.current = true;
      blaettere(weg < 0 ? 1 : -1);
    },
    onPointerUp: los,
    onPointerCancel: los,
    onWheel: (e: ReactWheelEvent<HTMLElement>) => {
      if (e.ctrlKey || (e.target as Element).closest("[data-nicht-ziehen]")) return;
      geste.current ??= neueGeste();
      const um = geste.current(e.nativeEvent);
      if (um) blaettere(um);
    },
    onDragStart: (e: ReactDragEvent) => e.preventDefault(),
    onClickCapture: (e: ReactMouseEvent) => {
      if (!gezogen.current) return;
      gezogen.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };
}
