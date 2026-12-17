"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

import { Haken } from "./Teile";

/* ---------------------------------------------------------------------------
   Eigenes Auswahlfeld statt <select>

   Die Liste eines <select> zeichnet das Betriebssystem, sie lässt sich nicht
   gestalten. Diese hier ist ein Popover: Sie liegt über allem, auch über
   offenen Fenstern, und wird von keinem Rand abgeschnitten. Reicht der Platz
   unten nicht, geht sie nach oben auf.

   Tastatur wie gewohnt: Pfeile, Pos1/Ende, Enter, Leertaste, Escape und
   Anfangsbuchstaben. Der Fokus bleibt die ganze Zeit auf dem Feld.
--------------------------------------------------------------------------- */

export interface Option {
  wert: string;
  label: string;
  gruppe?: string;
}

const FELD =
  "flex min-h-12 w-full items-center justify-between gap-3 rounded-fliese border-2 border-[#aebccb] bg-white px-4 text-left text-tinte transition-colors hover:border-royal/60 focus:outline-none focus-visible:border-royal aria-expanded:border-royal/60";
const LISTE = "wahlliste w-max overflow-y-auto overscroll-contain rounded-[16px] border border-linie bg-white p-1.5 text-tinte shadow-[0_16px_40px_-12px_rgb(8_46_83/0.35)]";
const ZEILE = "flex min-h-11 cursor-pointer select-none items-center justify-between gap-3 rounded-[10px] px-3 py-2 leading-tight";
const ABSTAND = 6;

export function Auswahlfeld({
  label,
  wert,
  onWert,
  optionen,
  ansage,
  className = "",
  schrift = "",
}: {
  /** sichtbare Beschriftung über dem Feld */
  label?: string;
  wert: string;
  onWert: (wert: string) => void;
  optionen: Option[];
  /** Name für Vorleseprogramme, wenn keine Beschriftung zu sehen ist */
  ansage?: string;
  className?: string;
  schrift?: string;
}) {
  const id = useId();
  const [offen, setOffen] = useState(false);
  const [aktiv, setAktiv] = useState(0);
  const knopf = useRef<HTMLButtonElement>(null);
  const liste = useRef<HTMLDivElement>(null);
  const getippt = useRef({ text: "", zeit: 0 });
  const gewaehlt = optionen.findIndex((o) => o.wert === wert);

  useLayoutEffect(() => {
    const l = liste.current;
    const k = knopf.current;
    if (!l || !k || !offen) return;
    l.showPopover?.();

    let bild = 0;
    let zuletzt = "";
    const setze = () => {
      /* folgt dem Feld, solange die Liste offen ist: beim Scrollen und wenn sich darüber etwas verschiebt */
      bild = requestAnimationFrame(setze);
      const r = k.getBoundingClientRect();
      const lage = [r.top, r.left, r.width, window.innerHeight, window.innerWidth].join();
      if (lage === zuletzt) return;
      zuletzt = lage;
      /* lange Namen dürfen breiter sein als das Feld, aber nie über den Bildschirm hinaus */
      l.style.minWidth = `${r.width}px`;
      l.style.maxWidth = `${Math.max(r.width, Math.min(390, window.innerWidth - 20))}px`;
      l.style.left = `${Math.max(10, Math.min(r.left, window.innerWidth - l.offsetWidth - 10))}px`;
      const unten = window.innerHeight - r.bottom - ABSTAND - 10;
      const oben = r.top - ABSTAND - 10;
      const bedarf = Math.min(l.scrollHeight + 2, 340);
      const hoch = unten < bedarf && oben > unten;
      l.style.maxHeight = `${Math.max(120, Math.min(bedarf, hoch ? oben : unten))}px`;
      l.style.top = hoch ? "auto" : `${r.bottom + ABSTAND}px`;
      l.style.bottom = hoch ? `${window.innerHeight - r.top + ABSTAND}px` : "auto";
    };
    setze();

    const daneben = (e: PointerEvent) => {
      const z = e.target as Node;
      if (!l.contains(z) && !k.contains(z)) setOffen(false);
    };
    document.addEventListener("pointerdown", daneben);
    return () => {
      cancelAnimationFrame(bild);
      document.removeEventListener("pointerdown", daneben);
      if (l.isConnected) l.hidePopover?.();
    };
  }, [offen]);

  /* die markierte Zeile im Blick halten, ohne die Seite zu bewegen */
  useEffect(() => {
    const l = liste.current;
    const z = offen ? l?.querySelector<HTMLElement>(`[data-nr="${aktiv}"]`) : null;
    if (!l || !z) return;
    if (z.offsetTop < l.scrollTop) l.scrollTop = z.offsetTop - 6;
    else if (z.offsetTop + z.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = z.offsetTop + z.offsetHeight - l.clientHeight + 6;
  }, [offen, aktiv]);

  const oeffne = () => {
    setAktiv(Math.max(0, gewaehlt));
    setOffen(true);
    knopf.current?.focus(); // Safari gibt angeklickten Knöpfen keinen Fokus
  };
  const waehle = (i: number) => {
    setOffen(false);
    if (optionen[i] && optionen[i].wert !== wert) onWert(optionen[i].wert);
  };

  function taste(e: KeyboardEvent) {
    const letzte = optionen.length - 1;
    if (e.key === "Tab") return setOffen(false);
    if (e.key === "Escape") {
      if (!offen) return;
      /* nur die Liste schließen, nicht das Fenster darunter */
      e.preventDefault();
      e.stopPropagation();
      return setOffen(false);
    }
    if (e.key === "Enter" || (e.key === " " && Date.now() - getippt.current.zeit > 700)) {
      e.preventDefault();
      return offen ? waehle(aktiv) : oeffne();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!offen) return oeffne();
      return setAktiv((i) => Math.min(letzte, Math.max(0, i + (e.key === "ArrowDown" ? 1 : -1))));
    }
    if (offen && (e.key === "Home" || e.key === "End")) {
      e.preventDefault();
      return setAktiv(e.key === "Home" ? 0 : letzte);
    }
    if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    const jetzt = Date.now();
    const text = (jetzt - getippt.current.zeit < 700 ? getippt.current.text : "") + e.key.toLowerCase();
    getippt.current = { text, zeit: jetzt };
    const treffer = optionen.findIndex((o) => o.label.toLowerCase().startsWith(text));
    if (treffer < 0) return;
    if (offen) setAktiv(treffer);
    else waehle(treffer);
  }

  return (
    <div className={className}>
      {label && (
        <span className="mb-1 block text-sm font-semibold" id={`${id}-name`} onClick={() => knopf.current?.focus()}>
          {label}
        </span>
      )}
      <button
        aria-activedescendant={offen ? `${id}-${aktiv}` : undefined}
        aria-controls={`${id}-liste`}
        aria-expanded={offen}
        aria-haspopup="listbox"
        aria-label={label ? undefined : ansage}
        aria-labelledby={label ? `${id}-name` : undefined}
        className={`${FELD} ${schrift}`}
        onClick={() => (offen ? setOffen(false) : oeffne())}
        onKeyDown={taste}
        ref={knopf}
        role="combobox"
        type="button"
      >
        <span className="truncate">{optionen[gewaehlt]?.label ?? ""}</span>
        <svg aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${offen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 14 14">
          <path d="m2.5 5 4.5 4.5L11.5 5" />
        </svg>
      </button>
      <div
        aria-label={label ?? ansage}
        className={LISTE}
        data-offen={offen || undefined}
        id={`${id}-liste`}
        onPointerDown={(e) => e.pointerType === "mouse" && e.preventDefault()}
        onMouseDown={(e) => e.preventDefault()}
        popover="manual"
        ref={liste}
        role="listbox"
      >
        {optionen.map((o, i) => (
          <div key={o.wert} role="presentation">
            {o.gruppe && o.gruppe !== optionen[i - 1]?.gruppe && (
              <p className={`px-3 pb-1 text-sm font-semibold text-leise ${i ? "mt-1.5 border-t border-linie pt-2.5" : "pt-1.5"}`}>{o.gruppe}</p>
            )}
            <div
              aria-selected={i === gewaehlt}
              className={`${ZEILE} ${i === aktiv ? "bg-eis" : ""} ${i === gewaehlt ? "font-semibold text-royal" : ""}`}
              data-nr={i}
              id={`${id}-${i}`}
              onClick={() => waehle(i)}
              onPointerMove={() => i !== aktiv && setAktiv(i)}
              role="option"
            >
              <span>{o.label}</span>
              {i === gewaehlt && (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-royal text-white">
                  <Haken className="h-3.5 w-3.5" />
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
