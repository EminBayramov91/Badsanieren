import Link from "next/link";

import { liste, SEITE, zahlen, type Anfrage, type Ansicht } from "@/crm/anfragen";
import { Auffrischen } from "@/crm/Auffrischen";
import { kurz, lang, tagInBerlin } from "@/crm/datum";
import { adresse, liesFilter, type Filter } from "@/crm/filter";
import { nurAngemeldet } from "@/crm/sitzung";
import { istOffen } from "@/crm/status";
import { Kopf, RAHMEN, Rueckruf, Status, telefonlink, Testschild } from "@/crm/Teile";

/* ---------------------------------------------------------------------------
   Die Liste

   Die erste Ansicht beantwortet eine Frage: Wen muss ich heute anrufen?
   Das sind fällige Rückrufe und alles, was noch niemand angefasst hat.
--------------------------------------------------------------------------- */

const ANSICHTEN: { id: Ansicht; name: string }[] = [
  { id: "heute", name: "Heute dran" },
  { id: "offen", name: "Alle offenen" },
  { id: "fertig", name: "Abgeschlossen" },
];

const LEER: Record<Ansicht, [string, string]> = {
  heute: ["Für heute ist alles erledigt", "Neue Anfragen und fällige Rückrufe erscheinen hier von selbst."],
  offen: ["Keine offenen Anfragen", "Sobald jemand das Formular abschickt, steht die Anfrage hier."],
  fertig: ["Noch nichts abgeschlossen", "Anfragen mit dem Status „Auftrag“ oder „Absage“ stehen hier."],
};

function Zeile({ a, f }: { a: Anfrage; f: Filter }) {
  return (
    <li className="relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 border-b border-linie px-4 py-3.5 transition-colors last:border-b-0 hover:bg-blau-hell/60 sm:px-5 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_auto_5rem_3rem] lg:items-center">
      <Link className="block truncate text-[1.08rem] font-bold after:absolute after:inset-0" href={adresse(`/crm/anfrage/${a.id}`, f)}>
        {a.name || "Ohne Namen"}
      </Link>
      <p className="col-span-2 min-w-0 text-leise max-lg:order-3 max-lg:line-clamp-2 lg:col-span-1 lg:truncate">{a.betreff}</p>
      <div className="col-span-2 flex min-h-11 flex-wrap items-center gap-1.5 max-lg:order-4 max-lg:pr-14 lg:col-span-1 lg:justify-end">
        {a.test && <Testschild />}
        {a.rueckruf && istOffen(a.status) && <Rueckruf tag={a.rueckruf} />}
        <Status id={a.status} />
      </div>
      <time className="text-right text-sm text-leise max-lg:order-2" dateTime={a.eingegangen.toISOString()} title={lang(a.eingegangen)}>
        {kurz(a.eingegangen)}
      </time>
      <div className="max-lg:absolute max-lg:bottom-3.5 max-lg:right-4">
        {a.telefon && (
          <a aria-label={`${a.name || "Kontakt"} anrufen`} className="crm-knopf relative z-10 w-11 !p-0 text-blau" href={telefonlink(a.telefon)} title={a.telefon}>
            <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
            </svg>
          </a>
        )}
      </div>
    </li>
  );
}

function Block({ titel, anfragen, f }: { titel?: string; anfragen: Anfrage[]; f: Filter }) {
  if (!anfragen.length) return null;
  return (
    <section className="mt-6 first:mt-0">
      {titel && (
        <h2 className="mb-2 font-bold">
          {titel} <span className="font-normal text-leise">{anfragen.length}</span>
        </h2>
      )}
      <ul className="overflow-hidden rounded-[10px] bg-papier">
        {anfragen.map((a) => (
          <Zeile a={a} f={f} key={a.id} />
        ))}
      </ul>
    </section>
  );
}

export default async function Listenseite({ searchParams }: PageProps<"/crm">) {
  await nurAngemeldet();
  const p = await searchParams;
  const f = liesFilter(p);
  const grenze = Math.min(Math.max(Number(p.bis) || SEITE, SEITE), 2000);

  const [geholt, zahl] = await Promise.all([liste(f.ansicht, f.suche, grenze + 1), zahlen()]);
  const anfragen = geholt.slice(0, grenze);
  const heute = tagInBerlin();
  const [leerTitel, leerText] = f.suche ? [`Nichts gefunden zu „${f.suche}“`, "Suchen Sie nach Name, Telefonnummer, E-Mail oder einem Wort aus der Anfrage."] : LEER[f.ansicht];

  return (
    <>
      <Kopf />
      <Auffrischen />
      <main className={`${RAHMEN} pb-16 pt-5 sm:pt-7`}>
        <h1 className="sr-only">Anfragen</h1>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Ansicht" className="grid grid-cols-3 gap-1 rounded-[10px] bg-papier p-1 sm:inline-grid">
            {ANSICHTEN.map((a) => {
              const aktiv = !f.suche && a.id === f.ansicht;
              return (
                <Link
                  aria-current={aktiv ? "page" : undefined}
                  className={`flex min-h-12 flex-col items-center justify-center rounded-md px-2 text-center text-sm leading-tight transition-colors sm:flex-row sm:gap-2 sm:px-4 sm:text-base ${aktiv ? "bg-tinte text-white" : "hover:bg-grund"}`}
                  href={adresse("/crm", { ansicht: a.id, suche: "" })}
                  key={a.id}
                >
                  <span className="font-semibold">{a.name}</span>
                  <span className={aktiv ? "text-white/80" : "text-leise"}>{zahl[a.id]}</span>
                </Link>
              );
            })}
          </nav>

          <form action="/crm" className="flex gap-2 lg:w-[380px]" role="search">
            {f.ansicht !== "heute" && <input name="ansicht" type="hidden" value={f.ansicht} />}
            <label className="sr-only" htmlFor="suche">
              Suche nach Name, Telefon, E-Mail oder Stichwort
            </label>
            <input className="crm-eingabe" defaultValue={f.suche} id="suche" key={f.suche} name="suche" placeholder="Name, Telefon, Stichwort" type="search" />
            <button className="crm-knopf" type="submit">
              Suchen
            </button>
          </form>
        </div>

        <div className="mt-6">
          {f.suche && anfragen.length > 0 && (
            <p className="mb-3">
              Treffer zu <b>„{f.suche}“</b> in allen Anfragen.{" "}
              <Link className="font-semibold text-blau underline underline-offset-4" href={adresse("/crm", { ...f, suche: "" })}>
                Suche beenden
              </Link>
            </p>
          )}

          {!anfragen.length ? (
            <div className="crm-karte py-12 text-center">
              <p className="text-xl font-bold">{leerTitel}</p>
              <p className="mx-auto mt-1 max-w-[46ch] text-leise">{leerText}</p>
              {(f.suche || (f.ansicht === "heute" && zahl.offen > 0)) && (
                <Link className="crm-knopf mt-5" href={adresse("/crm", { suche: "", ansicht: f.suche ? f.ansicht : "offen" })}>
                  {f.suche ? "Suche beenden" : `Alle offenen ansehen (${zahl.offen})`}
                </Link>
              )}
            </div>
          ) : f.ansicht === "heute" && !f.suche ? (
            <>
              <Block anfragen={anfragen.filter((a) => a.rueckruf && a.rueckruf <= heute)} f={f} titel="Rückruf fällig" />
              <Block anfragen={anfragen.filter((a) => !a.rueckruf)} f={f} titel="Neu eingegangen" />
            </>
          ) : (
            <Block anfragen={anfragen} f={f} />
          )}

          {geholt.length > grenze && (
            <Link className="crm-knopf mt-4 w-full" href={adresse("/crm", f, { bis: String(grenze + SEITE) })} scroll={false}>
              Weitere anzeigen
            </Link>
          )}
        </div>
      </main>
    </>
  );
}
