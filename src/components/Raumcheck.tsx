"use client";

import { useId, useState } from "react";

import { useStand, vorschlaege, type Bildfeld, type Kundenfoto } from "@/components/Badberatung";
import { Haken, KONTUR, Pfeil, TUERKIS } from "@/components/Teile";
import { KI_HINWEIS } from "@/lib/inhalt";
import { modelleFuer, type Modell } from "@/lib/katalog";
import { ERGEBNIS, flaeche, groesseAus, pruefeRaum, schaetzeEin, zahl, type Einschaetzung, type Raum, type Raumfeld } from "@/lib/raum";

/* ---------------------------------------------------------------------------
   "Zeigen Sie uns Ihr Badezimmer." — freiwillige Maße und Fotos

   Nichts davon ist Voraussetzung für eine Anfrage. Die Fotos werden im
   Browser verkleinert (dabei fallen auch Ortsdaten der Kamera weg) und erst
   mit der Anfrage übertragen.
--------------------------------------------------------------------------- */

const KANTE = 1600;

async function verkleinere(datei: File): Promise<Kundenfoto> {
  const bild = await createImageBitmap(datei);
  const faktor = Math.min(1, KANTE / Math.max(bild.width, bild.height));
  const leinwand = document.createElement("canvas");
  leinwand.width = Math.round(bild.width * faktor);
  leinwand.height = Math.round(bild.height * faktor);
  leinwand.getContext("2d")?.drawImage(bild, 0, 0, leinwand.width, leinwand.height);
  bild.close();
  const klein = await new Promise<Blob | null>((fertig) => leinwand.toBlob(fertig, "image/jpeg", 0.82));
  if (!klein) throw new Error("Bild nicht lesbar");
  return { datei: klein, vorschau: URL.createObjectURL(klein) };
}

function Bildwahl({ feld, titel, hinweis }: { feld: Bildfeld; titel: string; hinweis: string }) {
  const { fotos, setzeFoto } = useStand();
  const id = useId();
  const [fehler, setFehler] = useState("");
  const foto = fotos[feld];

  async function nimm(datei: File | undefined) {
    if (!datei) return;
    setFehler("");
    try {
      setzeFoto(feld, await verkleinere(datei));
    } catch {
      setFehler("Dieses Bild können wir nicht lesen. Bitte wählen Sie ein JPG oder PNG.");
    }
  }

  return (
    <div>
      <div className="relative flex min-h-28 items-center gap-4 rounded-fliese border-[1.5px] border-dashed border-[#9db2c7] bg-eis p-3 focus-within:border-royal focus-within:ring-2 focus-within:ring-royal">
        {foto ? (
          // eslint-disable-next-line @next/next/no-img-element -- lokale Vorschau, gibt es nur in diesem Browser
          <img alt={`Ihr Bild: ${titel}`} className="h-22 w-28 shrink-0 rounded-[8px] object-cover" src={foto.vorschau} />
        ) : (
          <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-2xl leading-none text-royal">
            +
          </span>
        )}
        <div>
          <label className="block font-semibold text-royal after:absolute after:inset-0 after:cursor-pointer" htmlFor={id}>
            {titel}
          </label>
          <p className="text-sm text-leise">{foto ? "Antippen, um das Bild zu tauschen" : hinweis}</p>
        </div>
        <input
          accept="image/*"
          className="sr-only"
          id={id}
          onChange={(e) => {
            void nimm(e.target.files?.[0]);
            e.target.value = "";
          }}
          type="file"
        />
      </div>
      {foto && (
        <button className="min-h-11 text-sm font-semibold text-royal underline underline-offset-4" onClick={() => setzeFoto(feld, undefined)} type="button">
          Bild entfernen
        </button>
      )}
      {fehler && (
        <p className="mt-1 text-sm font-semibold text-[#b4232b]" role="alert">
          {fehler}
        </p>
      )}
    </div>
  );
}

interface Ergebnis {
  modelle: { modell: Modell; e: Einschaetzung }[];
  flaeche: number | null;
}

const ZEICHEN: Record<Einschaetzung["art"], string> = {
  plausibel: "bg-tuerkis/15 text-tuerkis-text",
  offen: "bg-eis text-royal",
  konflikt: "bg-[#fdecec] text-[#8a1820]",
};

export function Raumcheck() {
  const { projekt, setze, weiter, weiterNach, zeigeFrage, fotos } = useStand();
  const id = useId();
  const { raum } = projekt;
  const [fehler, setFehler] = useState<Partial<Record<Raumfeld, string>>>({});
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);

  function setzeRaum(teil: Partial<Raum>) {
    setze({ raum: { ...raum, ...teil } });
    setErgebnis(null);
    setFehler({});
  }

  /** Maße prüfen und merken; null bei ungültigen Angaben */
  function uebernimm() {
    const neu = pruefeRaum(raum);
    setFehler(neu);
    const erstes = (["laenge", "breite", "hoehe"] as const).find((f) => neu[f]);
    if (erstes) {
      document.getElementById(`${id}-${erstes}`)?.focus();
      return null;
    }
    const m2 = flaeche(raum);
    const groesse = m2 ? groesseAus(m2) : projekt.groesse;
    if (groesse !== projekt.groesse) setze({ groesse });
    return { ...projekt, groesse, umfang: projekt.umfang || "Komplettsanierung" };
  }

  function finde() {
    const p = uebernimm();
    if (!p) return;
    /* ohne Paketwahl alle Kategorien ansehen, sonst nur die gewählte */
    const liste = p.paket ? vorschlaege(p) : (["kompakt", "komfort", "premium"] as const).flatMap((k) => modelleFuer({ kategorie: k, wasch: p.wasch })).slice(0, 6);
    setErgebnis({ flaeche: flaeche(raum), modelle: liste.map((modell) => ({ modell, e: schaetzeEin(raum, modell) })) });
  }

  function zumBerater(p: typeof projekt) {
    setze({ umfang: p.umfang });
    weiterNach("umfang", p);
    zeigeFrage();
  }

  const feld = "min-h-12 w-full rounded-fliese border-2 bg-white pl-4 pr-10 text-tinte focus-visible:border-royal focus-visible:outline-none";

  return (
    <section aria-labelledby={`${id}-titel`} className="mx-auto mt-8 w-full max-w-[1320px] rounded-karte bg-white p-5 text-tinte sm:p-8" id="raum">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <div>
          <p className="text-sm font-semibold text-tuerkis-text">Freiwillig</p>
          <h3 className="kopf mt-1 text-[1.6rem] text-royal sm:text-[2rem]" id={`${id}-titel`}>
            Zeigen Sie uns Ihr Badezimmer.
          </h3>
          <p className="mt-3 text-leise">
            Geben Sie die ungefähren Raummaße ein und laden Sie ein Foto hoch. Wir zeigen Ihnen eine erste Auswahl. Die tatsächliche Machbarkeit prüfen wir vor Ort.
          </p>
          <p className="mt-3 text-sm text-leise">Ihre Bilder bleiben in Ihrem Browser, bis Sie die Anfrage absenden.</p>
        </div>

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            finde();
          }}
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {(
              [
                ["laenge", "Länge", "3,20"],
                ["breite", "Breite", "2,20"],
                ["hoehe", "Höhe (optional)", "2,50"],
              ] as [Raumfeld, string, string][]
            ).map(([f, titel, beispiel]) => (
              <div key={f}>
                <label className="mb-1 block text-sm font-semibold" htmlFor={`${id}-${f}`}>
                  {titel}
                </label>
                <div className="relative">
                  <input
                    aria-describedby={fehler[f] ? `${id}-${f}-f` : undefined}
                    aria-invalid={Boolean(fehler[f])}
                    className={`${feld} ${fehler[f] ? "border-[#b4232b]" : "border-[#aebccb]"}`}
                    id={`${id}-${f}`}
                    inputMode="decimal"
                    maxLength={10}
                    onChange={(e) => setzeRaum({ [f]: e.target.value })}
                    placeholder={beispiel}
                    value={raum[f]}
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-leise">
                    m
                  </span>
                </div>
                {fehler[f] && (
                  <p className="mt-1 text-sm font-semibold text-[#b4232b]" id={`${id}-${f}-f`}>
                    {fehler[f]}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-semibold" htmlFor={`${id}-tuer`}>
                Badtür (optional)
              </label>
              <select className={`${feld} border-[#aebccb]`} id={`${id}-tuer`} onChange={(e) => setzeRaum({ tuer: e.target.value as Raum["tuer"] })} value={raum.tuer}>
                <option value="">Weiß ich nicht</option>
                <option value="innen">Öffnet nach innen</option>
                <option value="aussen">Öffnet nach außen</option>
              </select>
            </div>
            <label className="flex min-h-12 items-center gap-3 self-end">
              <input
                checked={raum.rechteckig === "nein"}
                className="h-5 w-5 shrink-0 accent-royal"
                onChange={(e) => setzeRaum({ rechteckig: e.target.checked ? "nein" : "ja" })}
                type="checkbox"
              />
              Der Raum hat Schrägen, Winkel oder Nischen
            </label>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Bildwahl feld="foto" hinweis="Am besten vom Eingang aus" titel="Foto vom Bad" />
            <Bildwahl feld="skizze" hinweis="Gegenseite oder Grundriss" titel="Zweites Foto oder Skizze" />
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button className={TUERKIS} type="submit">
              Passende Bäder finden <Pfeil />
            </button>
            {!fotos.foto && (
              <button
                className={KONTUR}
                onClick={() => {
                  const p = uebernimm();
                  if (p) zumBerater(p);
                }}
                type="button"
              >
                Ohne Foto weiter
              </button>
            )}
            <button
              className={KONTUR}
              onClick={() => {
                if (!uebernimm()) return;
                setze({ gestaltung: true });
                weiter("anfrage");
                zeigeFrage();
              }}
              type="button"
            >
              Gestaltungsvorschlag anfragen
            </button>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-leise">{KI_HINWEIS}</p>
        </form>
      </div>

      <div aria-live="polite">
        {ergebnis && (
          <div className="mt-8 border-t border-linie pt-6">
            <p className="font-semibold">{ergebnis.flaeche ? `Ihr Bad hat etwa ${zahl(ergebnis.flaeche)} m².` : "Danke für Ihre Angaben."}</p>
            {ergebnis.modelle.map(({ modell, e }) => (
              <article className="mt-4 rounded-[18px] border-[1.5px] border-linie p-4 sm:p-5" key={modell.model_id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="kopf text-[1.3rem] text-royal">{modell.working_name}</h4>
                  <p className={`rounded-full px-3 py-1 text-sm font-semibold ${ZEICHEN[e.art]}`}>{ERGEBNIS[e.art]}</p>
                </div>
                <ul className="mt-3 space-y-1">
                  {e.gruende.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
                <p className="mt-3 text-sm font-semibold text-leise">Keine bestätigte Eignung ohne Aufmaß.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    className={TUERKIS}
                    onClick={() => {
                      if (e.art === "konflikt") {
                        weiter("anfrage");
                      } else {
                        const p = { ...projekt, umfang: projekt.umfang || "Komplettsanierung", paket: modell.category, wasch: modell.wasch, modell: modell.model_id };
                        setze(p);
                        weiterNach("umfang", p);
                      }
                      zeigeFrage();
                    }}
                    type="button"
                  >
                    {e.art === "konflikt" ? "Persönlich beraten lassen" : "Dieses Bad übernehmen"} <Pfeil />
                  </button>
                  <a className="inline-flex min-h-12 items-center px-2 font-semibold text-royal underline underline-offset-4" href={`#bad-${modell.model_id}`}>
                    Alle Artikel ansehen
                  </a>
                </div>
              </article>
            ))}
            {!ergebnis.modelle.length && (
              <div className="mt-3">
                <p>Für Ihre Auswahl haben wir noch kein geprüftes Modellbad. Wir beraten Sie persönlich und stellen Ihr Bad mit Ihnen zusammen.</p>
                <button
                  className={`${TUERKIS} mt-4`}
                  onClick={() => {
                    weiter("anfrage");
                    zeigeFrage();
                  }}
                  type="button"
                >
                  <Haken /> Persönlich beraten lassen
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
