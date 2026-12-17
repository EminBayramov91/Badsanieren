"use client";

import { useEffect, useState } from "react";

import { useWischen } from "@/components/MausZiehen";
import { Foto } from "@/components/Teile";
import { HEROSZENEN } from "@/lib/inhalt";

/* ---------------------------------------------------------------------------
   Fünf Bilder im Hero: fertiges Bad, Rückbau, Technik, Ausstattung, fertiges
   Bad. Läuft einmal durch und bleibt am Ende stehen. Ohne Ton. Wer weniger
   Bewegung eingestellt hat, sieht das erste Bild und kann selbst starten.
--------------------------------------------------------------------------- */

const DAUER = 4500;
const LETZTE = HEROSZENEN.length - 1;

const KNOPF =
  "inline-flex min-h-11 items-center rounded-full bg-nacht/80 px-4 text-sm font-semibold text-white transition-colors hover:bg-nacht focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-aqua";

export function Heropraesentation() {
  const [szene, setSzene] = useState(0);
  const [laeuft, setLaeuft] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = window.setTimeout(() => setLaeuft(true), 0);
    return () => window.clearTimeout(start);
  }, []);

  const amEnde = szene === LETZTE;
  const spielt = laeuft && !amEnde;
  const zug = useWischen((um) => {
    setLaeuft(false);
    setSzene(Math.min(LETZTE, Math.max(0, szene + um)));
  });

  useEffect(() => {
    if (!spielt) return;
    const uhr = window.setTimeout(() => setSzene((s) => Math.min(s + 1, LETZTE)), DAUER);
    return () => window.clearTimeout(uhr);
  }, [spielt, szene]);

  return (
    <figure aria-label="Vom alten zum neuen Bad in fünf Bildern" className="relative aspect-[4/3] overflow-hidden rounded-karte lg:aspect-[4/5]" {...zug}>
      {HEROSZENEN.map((s, i) => (
        <div aria-hidden={i !== szene} className="bs-bild absolute inset-0" data-aktiv={i === szene} key={s.bild.src}>
          <Foto bild={s.bild} sizes="(min-width: 1024px) 560px, 100vw" zuerst={i === 0} />
        </div>
      ))}
      <div className="absolute inset-x-3 top-3 flex justify-end gap-2">
        <button
          className={KNOPF}
          onClick={() => {
            if (amEnde) {
              setSzene(0);
              setLaeuft(true);
            } else {
              setLaeuft((l) => !l);
            }
          }}
          type="button"
        >
          {amEnde ? "Noch einmal" : spielt ? "Pause" : "Abspielen"}
        </button>
        {!amEnde && (
          <button className={KNOPF} onClick={() => setSzene(LETZTE)} type="button">
            Überspringen
          </button>
        )}
      </div>
      <figcaption className="absolute inset-x-3 bottom-3 flex flex-col items-start gap-1.5">
        <span className="rounded-full bg-white px-4 py-2 font-semibold text-royal">{HEROSZENEN[szene].text}</span>
        <span className="rounded-full bg-nacht/80 px-3 py-1.5 text-xs font-medium text-white">Beispielbild aus einem RADEX-Projekt</span>
      </figcaption>
    </figure>
  );
}
