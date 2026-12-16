import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { anfrageLoeschen, notizSchreiben, rueckrufSetzen, statusSetzen } from "@/app/crm/aktionen";
import { lade, type Eintrag } from "@/crm/anfragen";
import { kurz, lang, rueckrufText, tagInBerlin, tagPlus } from "@/crm/datum";
import { adresse, liesFilter } from "@/crm/filter";
import { Knopf } from "@/crm/Knopf";
import { MARKE } from "@/crm/marke";
import { nurAngemeldet } from "@/crm/sitzung";
import { istOffen, STATUS, statusName } from "@/crm/status";
import { Kopf, RAHMEN, Rueckruf, Status, telefonlink, Testschild } from "@/crm/Teile";

export const metadata: Metadata = { title: "Anfrage" };

/* Steht schon im Kopf der Seite */
const OBEN = new Set(["name", "telefon", "e-mail"]);

/* Anklickbar sind nur Dateien aus dem Speicher der RADEX-Website. Andere
   Adressen hat jemand ins Formular getippt; sie bleiben Text. */
const DATEI = /(https:\/\/(?:(?:www\.)?radex-objektmanagement\.de|radex-five\.vercel\.app)\/anfrage-datei\/\S+|https:\/\/[a-z0-9.-]+\.blob\.vercel-storage\.com\/\S+)/;

function Wert({ text }: { text: string }) {
  return text.split(DATEI).map((teil, i) =>
    i % 2 ? (
      <a className="text-blau underline underline-offset-4" href={teil} key={i} rel="noopener noreferrer" target="_blank">
        Datei öffnen
      </a>
    ) : (
      teil
    ),
  );
}

function was(e: Eintrag) {
  if (e.art === "status") return <>Status: {statusName(e.text)}</>;
  if (e.art === "rueckruf") return e.text ? <>Rückruf am {e.text.split("-").reverse().join(".")}</> : <>Rückruf entfernt</>;
  return e.text;
}

export default async function Anfrageseite({ params, searchParams }: PageProps<"/crm/anfrage/[id]">) {
  await nurAngemeldet();
  const { id } = await params;
  const f = liesFilter(await searchParams);
  const geladen = await lade(id);
  if (!geladen) notFound();

  const { anfrage: a, verlauf, weitere } = geladen;
  const zurueck = adresse("/crm", f);
  const heute = tagInBerlin();
  const angaben = a.angaben.filter(([label]) => !OBEN.has(label.toLowerCase()));
  const kennung = <input name="id" type="hidden" value={a.id} />;

  return (
    <>
      <Kopf />
      <main className={`${RAHMEN} pb-16 pt-3`}>
        <Link className="inline-flex min-h-11 items-center gap-2 font-semibold text-blau underline-offset-4 hover:underline" href={zurueck}>
          <span aria-hidden="true">←</span> Zur Liste
        </Link>

        <header className="mt-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <Status id={a.status} />
            {a.rueckruf && <Rueckruf tag={a.rueckruf} />}
            {a.test && <Testschild />}
          </div>
          <h1 className="mt-2 text-[1.8rem] font-bold leading-tight [overflow-wrap:anywhere] sm:text-[2.2rem]">{a.name || "Ohne Namen"}</h1>
          <p className="mt-1 text-leise [overflow-wrap:anywhere]">
            {a.betreff}
            <br />
            Eingegangen am {lang(a.eingegangen)}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {a.telefon && (
              <a className="crm-knopf crm-knopf-voll max-sm:w-full" href={telefonlink(a.telefon)}>
                Anrufen: {a.telefon}
              </a>
            )}
            {a.email && (
              <a className="crm-knopf max-w-full max-sm:w-full" href={`mailto:${encodeURIComponent(a.email).replace("%40", "@")}?subject=${encodeURIComponent(MARKE.betreff)}`}>
                <span className="truncate">E-Mail: {a.email}</span>
              </a>
            )}
          </div>
        </header>

        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:grid-rows-[auto_1fr] lg:items-start">
          {a.nachricht && (
            <section className="crm-karte">
              <h2 className="text-lg font-bold">Nachricht</h2>
              <p className="mt-2 max-w-[68ch] whitespace-pre-wrap [overflow-wrap:anywhere]">{a.nachricht}</p>
            </section>
          )}

          <div className={`grid gap-4 lg:col-start-2 lg:row-start-1 ${a.nachricht ? "lg:row-span-2" : ""}`}>
            <section className="crm-karte">
              <h2 className="text-lg font-bold">Status</h2>
              <form action={statusSetzen} className="mt-3 grid gap-1.5">
                {kennung}
                {STATUS.map((s) => {
                  const jetzt = s.id === a.status;
                  return (
                    <Knopf
                      aria-pressed={jetzt}
                      className={`crm-knopf !justify-start ${jetzt ? "!border-tinte !bg-tinte text-white disabled:!opacity-100" : ""}`}
                      key={s.id}
                      name="status"
                      value={s.id}
                    >
                      <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full border-2 ${jetzt ? "border-white bg-white" : "border-leise"}`} />
                      {s.name}
                    </Knopf>
                  );
                })}
              </form>
            </section>

            {istOffen(a.status) && (
              <section className="crm-karte">
                <h2 className="text-lg font-bold">Rückruf</h2>
                <p className="text-leise">{a.rueckruf ? `Geplant: ${rueckrufText(a.rueckruf)}` : "Kein Tag geplant"}</p>
                <form action={rueckrufSetzen} className="mt-3 flex flex-wrap gap-2">
                  {kennung}
                  {[
                    ["Morgen", tagPlus(heute, 1)],
                    ["In 3 Tagen", tagPlus(heute, 3)],
                    ["In 1 Woche", tagPlus(heute, 7)],
                  ].map(([text, tag]) => (
                    <Knopf className="crm-knopf flex-1 whitespace-nowrap !px-2" key={text} name="tag" value={tag}>
                      {text}
                    </Knopf>
                  ))}
                </form>
                <form action={rueckrufSetzen} className="mt-2 flex gap-2">
                  {kennung}
                  <label className="sr-only" htmlFor="tag">
                    Anderer Tag
                  </label>
                  <input className="crm-eingabe min-w-0" defaultValue={a.rueckruf ?? ""} id="tag" key={a.rueckruf} min={heute} name="tag" required type="date" />
                  <Knopf className="crm-knopf">Merken</Knopf>
                </form>
                {a.rueckruf && (
                  <form action={rueckrufSetzen}>
                    {kennung}
                    <Knopf className="mt-1 min-h-11 font-semibold text-blau underline underline-offset-4" name="tag" value="">
                      Rückruf entfernen
                    </Knopf>
                  </form>
                )}
              </section>
            )}

            <section className="crm-karte">
              <h2 className="text-lg font-bold">Notizen und Verlauf</h2>
              <form action={notizSchreiben} className="mt-3">
                {kennung}
                <label className="sr-only" htmlFor="text">
                  Neue Notiz
                </label>
                <textarea className="crm-eingabe min-h-24" id="text" maxLength={4000} name="text" placeholder="Was wurde besprochen?" required />
                <Knopf className="crm-knopf crm-knopf-voll mt-1.5">Notiz speichern</Knopf>
              </form>
              <ol className="mt-5 border-t border-linie">
                {verlauf.map((e) => (
                  <li className="border-b border-linie py-2.5" key={e.id}>
                    <p className={e.art === "notiz" ? "whitespace-pre-wrap [overflow-wrap:anywhere]" : "text-leise"}>{was(e)}</p>
                    <time className="text-sm text-leise" dateTime={e.zeit.toISOString()}>
                      {lang(e.zeit)}
                    </time>
                  </li>
                ))}
                <li className="py-2.5 text-leise">
                  <p>Anfrage eingegangen</p>
                  <time className="text-sm" dateTime={a.eingegangen.toISOString()}>
                    {lang(a.eingegangen)}
                  </time>
                </li>
              </ol>
            </section>
          </div>

          <div className="grid gap-4 lg:col-start-1">
            {(angaben.length > 0 || a.quelle) && (
              <section className="crm-karte">
                <h2 className="text-lg font-bold">Angaben aus dem Formular</h2>
                <dl className="mt-2">
                  {[...angaben, ...(a.quelle ? [["Gesendet von der Seite", a.quelle]] : [])].map(([label, wert], i) => (
                    <div className="grid gap-x-5 border-b border-linie py-2.5 last:border-b-0 sm:grid-cols-[13rem_minmax(0,1fr)]" key={i}>
                      <dt className="text-leise [overflow-wrap:anywhere]">{label}</dt>
                      <dd className="whitespace-pre-wrap font-semibold [overflow-wrap:anywhere]">
                        <Wert text={wert} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {weitere.length > 0 && (
              <section className="crm-karte">
                <h2 className="text-lg font-bold">Weitere Anfragen dieser Person</h2>
                <ul className="mt-2">
                  {weitere.map((w) => (
                    <li className="relative flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-linie py-2.5 last:border-b-0" key={w.id}>
                      <Link
                        className="min-w-0 basis-full font-semibold text-blau underline-offset-4 after:absolute after:inset-0 hover:underline"
                        href={adresse(`/crm/anfrage/${w.id}`, f)}
                      >
                        {w.betreff}
                      </Link>
                      <Status id={w.status} />
                      <span className="text-sm text-leise">{kurz(w.eingegangen)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <details className="group crm-karte">
              <summary className="flex min-h-6 items-center justify-between gap-4 font-semibold text-leise">
                Anfrage löschen
                <span
                  aria-hidden="true"
                  className="relative h-4 w-4 shrink-0 before:absolute before:left-0 before:top-[7px] before:h-0.5 before:w-4 before:bg-leise after:absolute after:left-[7px] after:top-0 after:h-4 after:w-0.5 after:bg-leise after:transition-transform after:duration-[380ms] group-[&[open]:not([data-schliesst])]:after:rotate-90"
                />
              </summary>
              <form action={anfrageLoeschen} className="pt-3">
                {kennung}
                <input name="zurueck" type="hidden" value={zurueck} />
                <p className="max-w-[60ch]">
                  Die Anfrage wird mit allen Notizen gelöscht, zum Beispiel weil die Person es verlangt. Das lässt sich nicht rückgängig machen. Die E-Mail im Postfach bleibt.
                </p>
                <Knopf className="crm-knopf mt-3 !border-faellig text-faellig hover:!bg-faellig hover:text-white">Endgültig löschen</Knopf>
              </form>
            </details>
          </div>
        </div>
      </main>
    </>
  );
}
