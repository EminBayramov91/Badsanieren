import { Einstieg, Erweiterungen, HeroSprechen, Leadformular, Monitor, Paketkarten, Projektstand, Technikkarten } from "@/components/Badberatung";
import { Heropraesentation } from "@/components/Heropraesentation";
import { Modellbad } from "@/components/Modellbad";
import { Raumcheck } from "@/components/Raumcheck";
import { Foto, Haken, Pfeil, TUERKIS } from "@/components/Teile";
import {
  ABLAUF,
  BILDER,
  DATENSCHUTZ,
  IMPRESSUM,
  LEISTUNGEN,
  PREISHINWEIS,
  PRODUKTE,
  TELEFON,
  TELEFON_LINK,
  WISSEN,
} from "@/lib/inhalt";
import { alleModelle } from "@/lib/katalog";
import { PREISE_FREIGEGEBEN, euro, preisVon } from "@/lib/preise";

/* ---------------------------------------------------------------------------
   BADSANIEREN Frankfurt — die Landingpage

   Aufbau und deutsche Texte nach index.html des Pakets (verbindliche
   Vorlage): Hero, Pakete, Berater direkt nach den Paketen, Leistungen,
   Ausstattung, Erweiterungen, Ablauf, Anfrage, Region, Badwissen.

   Gestaltung: flach und handwerklich. Der Leistungsumfang steht da wie
   die Positionen eines Angebots — das ist, was „Komplett heißt komplett“
   am Ende bedeutet.
--------------------------------------------------------------------------- */

function Wortmarke({ hell = false, gross = false }: { hell?: boolean; gross?: boolean }) {
  return (
    <span className={`kopf font-extrabold ${gross ? "text-[2rem] sm:text-[2.3rem]" : "text-[1.45rem] sm:text-[1.6rem]"} ${hell ? "text-white" : "text-royal"}`}>
      badsanieren<span className="text-tuerkis">.</span>
    </span>
  );
}

function Telefonsymbol({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 24 24">
      <path
        d="M6.6 3.5h2.6l1.4 4-2 1.4a11 11 0 0 0 6.5 6.5l1.4-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.9"
      />
    </svg>
  );
}

function Kopf({ etikett, titel, text, hell = false }: { etikett?: string; titel: string; text?: string; hell?: boolean }) {
  return (
    <div className="max-w-[760px]">
      {etikett && <p className={`etikett ${hell ? "text-aqua" : "text-tuerkis-text"}`}>{etikett}</p>}
      <h2 className={`kopf mt-3 text-[2rem] sm:text-[2.6rem] lg:text-[3rem] ${hell ? "text-white" : "text-royal"}`}>{titel}</h2>
      {text && <p className={`mt-4 text-lg leading-relaxed ${hell ? "text-white/85" : "text-leise"}`}>{text}</p>}
    </div>
  );
}

const RAHMEN = "mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8";

export default function Startseite() {
  const ab = preisVon("kompakt");
  return (
    <Projektstand>
      <header className="sticky top-0 z-40 border-b border-linie bg-white">
        <div className={`${RAHMEN} flex h-[72px] items-center justify-between gap-4`}>
          <a aria-label="badsanieren. – zum Seitenanfang" className="flex flex-col" href="#inhalt">
            <Wortmarke />
            <span className="hidden text-[0.75rem] font-medium text-leise sm:block">Komplett. Planbar. Fachgerecht.</span>
          </a>
          <nav aria-label="Hauptnavigation" className="hidden items-center gap-8 font-semibold lg:flex">
            <a className="py-2 hover:text-royal hover:underline hover:decoration-tuerkis hover:decoration-2 hover:underline-offset-8" href="#pakete">
              Badpakete
            </a>
            <a className="py-2 hover:text-royal hover:underline hover:decoration-tuerkis hover:decoration-2 hover:underline-offset-8" href="#beratung">
              LiveBeratung
            </a>
            <a className="py-2 hover:text-royal hover:underline hover:decoration-tuerkis hover:decoration-2 hover:underline-offset-8" href="#leistungen">
              Leistungen
            </a>
            <a className="py-2 hover:text-royal hover:underline hover:decoration-tuerkis hover:decoration-2 hover:underline-offset-8" href="#wissen">
              Badwissen
            </a>
          </nav>
          <div className="flex items-center gap-3 sm:gap-5">
            <a aria-label={`Anrufen: ${TELEFON}`} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-royal" href={TELEFON_LINK}>
              <Telefonsymbol className="h-6 w-6" />
              <span className="ziffern hidden text-[1.05rem] font-bold md:inline">{TELEFON}</span>
            </a>
            <span className="hidden sm:block">
              <a className={`${TUERKIS} min-h-11 px-5`} href="#anfrage">
                Festpreisangebot anfragen
              </a>
            </span>
          </div>
        </div>
      </header>

      <main id="inhalt">
        {/* ---------------- Hero: links die Aussage, rechts das Bad ---------------- */}
        <section className="bg-royal text-white">
          <div className={`${RAHMEN} grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:py-20`}>
            <div>
              <p className="etikett text-aqua">Ihr Bad. Unsere Verantwortung.</p>
              <h1 className="mt-4 max-w-[560px] text-base font-medium text-white/85 sm:text-lg">Komplettbadsanierung in Frankfurt am Main – zum vereinbarten Festpreis</h1>
              <p className="kopf mt-4 text-[2.9rem] font-extrabold sm:text-[3.9rem] xl:text-[4.5rem]">
                Altes Bad raus.
                <br />
                Neues Bad rein.
              </p>
              <p className="mt-5 text-[1.3rem] font-semibold leading-snug tracking-[-0.01em] text-aqua sm:text-[1.55rem]">
                Ein Ansprechpartner.
                <br />
                Ein verbindlicher Festpreis.
              </p>
              <p className="mt-5 max-w-[500px] text-lg leading-relaxed text-white/85">
                Von der ersten Planung bis zur letzten Fliese. Ihre komplette Badsanierung aus einer Hand.
              </p>

              <div className="mt-8 flex flex-wrap items-end gap-x-6 gap-y-3">
                <div>
                  <p className="text-sm font-medium text-white/80">Geplante Einstiegspakete ab</p>
                  <p className="kopf ziffern mt-1 text-[3rem] font-extrabold leading-none text-aqua sm:text-[3.5rem]">{euro(ab)}</p>
                </div>
                {!PREISE_FREIGEGEBEN && (
                  <p className="max-w-[250px] pb-1 text-sm leading-snug text-white/75">Beispielpreis. Verbindlicher Gesamtpreis nach Aufmaß und technischer Prüfung.</p>
                )}
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a className={`${TUERKIS} min-h-14 px-7`} href="#pakete">
                  Jetzt mein neues Bad planen <Pfeil />
                </a>
                <HeroSprechen />
              </div>
            </div>

            <Heropraesentation />
          </div>
        </section>

        <div className="border-b border-linie bg-white">
          <ul className={`${RAHMEN} flex flex-wrap items-center justify-center gap-x-10 gap-y-2 py-4 font-semibold sm:justify-between lg:justify-center lg:gap-x-20`}>
            {/* Region aus der früheren Leiste über dem Header (Vorlage: „Komplettbadsanierung in Frankfurt und im Rhein-Main-Gebiet“) */}
            {["Frankfurt und Rhein-Main-Gebiet", "Alle Gewerke", "Festpreis nach Prüfung", "Ein Ansprechpartner"].map((t) => (
              <li className="flex items-center gap-2.5" key={t}>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-tuerkis text-tinte">
                  <Haken className="h-3.5 w-3.5" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* ---------------- Pakete ---------------- */}
        <section className="py-16 sm:py-24" id="pakete">
          <div className={RAHMEN}>
            <Kopf
              etikett="Unsere Komplettbadpakete"
              text="Wählen Sie das Badpaket, das zu Ihrer Raumgröße und Ihren Vorstellungen passt."
              titel="Drei Pakete. Ein gemeinsamer Qualitätsanspruch."
            />
            <div className="mt-10">
              <Paketkarten />
            </div>
            <p className="mt-6 max-w-[900px] text-sm leading-relaxed text-tinte/75">
              {!PREISE_FREIGEGEBEN && "Beispielpreis. "}
              {PREISHINWEIS}
            </p>
          </div>
        </section>

        {/* ---------------- Berater ---------------- */}
        <section className="bg-royal py-16 text-white sm:py-24" id="beratung">
          <div className={RAHMEN}>
            <div className="mb-8 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
              <Kopf
                etikett="Digitaler Badberater (KI-gestützt)"
                hell
                text="Ihr neues Bad beginnt mit einem Gespräch. Klicken Sie sich durch ein paar kurze Fragen – oder sprechen Sie einfach mit dem Berater. Ihre Auswahl landet direkt in Ihrer Anfrage."
                titel="Welches Bad passt zu Ihnen?"
              />
              <Einstieg />
            </div>
            <Monitor />
            <Raumcheck />
          </div>
        </section>

        {/* ---------------- Leistungen: der Umfang wie im Angebot ---------------- */}
        <section className="bg-eis py-16 sm:py-24" id="leistungen">
          <div className={RAHMEN}>
            <Kopf etikett="Komplett heißt komplett" titel="Nicht nur ein neues Bad. Eine vollständige Sanierung." />

            <div className="mt-10 overflow-hidden rounded-karte bg-white shadow-karte">
              <div className="flex items-center justify-between gap-4 border-b border-linie px-4 py-4 sm:px-7">
                <p className="font-bold text-royal">Leistungsumfang Komplettbadsanierung</p>
                <p className="hidden text-sm font-medium text-leise md:block">Im Festpreis</p>
              </div>
              <ol>
                {LEISTUNGEN.map((l, i) => (
                  <li
                    className="grid grid-cols-[104px_1fr] items-center gap-x-4 gap-y-1.5 border-b border-linie px-4 py-4 last:border-b-0 sm:grid-cols-[150px_1fr] sm:px-7 md:grid-cols-[44px_180px_1fr_150px] md:gap-x-6"
                    key={l.titel}
                  >
                    <span className="ziffern hidden h-10 w-10 items-center justify-center rounded-full bg-eis text-[0.95rem] font-bold text-royal md:flex">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="relative row-span-2 block aspect-[4/3] overflow-hidden rounded-fliese md:row-span-1">
                      <Foto bild={l.bild} sizes="(min-width: 768px) 180px, 150px" />
                    </span>
                    <span className="min-w-0">
                      <span className="ziffern block text-xs font-semibold text-leise md:hidden">Pos. {String(i + 1).padStart(2, "0")}</span>
                      <h3 className="kopf text-[1.15rem] text-tinte sm:text-[1.3rem]">{l.titel}</h3>
                      <span className="mt-1 block text-[0.95rem] leading-snug text-leise sm:text-base sm:leading-normal">{l.text}</span>
                    </span>
                    <span className="col-start-2 inline-flex items-center gap-1.5 justify-self-start rounded-full bg-tuerkis/15 px-3 py-1 text-sm font-semibold text-tuerkis-text md:col-start-auto md:justify-self-end">
                      <Haken className="h-4 w-4" />
                      enthalten
                    </span>
                  </li>
                ))}
              </ol>
              <div className="grid gap-4 bg-royal px-4 py-7 text-white sm:px-7 lg:grid-cols-[260px_1fr] lg:gap-10 lg:py-9">
                <h3 className="kopf text-[1.45rem] text-aqua">Unser Festpreisprinzip</h3>
                <div className="space-y-2 text-white/90">
                  <p>
                    Nach der technischen Prüfung erhalten Sie ein vollständiges Angebot für den vereinbarten Leistungsumfang. Erforderliche Sanitär- und
                    Elektroarbeiten werden dabei berücksichtigt.
                  </p>
                  <p>Zusätzliche Kundenwünsche und Änderungen werden vor der Ausführung gesondert vereinbart.</p>
                </div>
              </div>
            </div>

            <div className="mt-12" id="technik">
              <h3 className="kopf text-[1.6rem] text-royal sm:text-[2rem]">Auch hinter den Fliesen muss alles stimmen.</h3>
              <p className="mt-3 max-w-[760px] text-leise">
                Unser Fachmann prüft vor Ort, welche Arbeiten notwendig sind. Sie erhalten ein vollständiges Festpreisangebot vor der Beauftragung.
              </p>
              <div className="mt-6">
                <Technikkarten />
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- Ausstattung ---------------- */}
        <section className="py-16 sm:py-24">
          <div className={RAHMEN}>
            <Kopf etikett="Ausstattung & Produkte" titel="Qualität, die Sie jeden Tag erleben." />
            <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {PRODUKTE.map((p) => (
                <li className="relative aspect-[4/3] overflow-hidden rounded-karte" key={p.titel}>
                  <Foto bild={p.bild} sizes="(min-width: 1024px) 440px, 50vw" />
                  <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-royal sm:bottom-4 sm:left-4 sm:px-4 sm:text-base">
                    {p.titel}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-leise">
              Beispielbilder aus RADEX-Projekten. Produktfotos ergänzen wir nach Freigabe durch den Hersteller.
            </p>
            {alleModelle().map((m) => (
              <Modellbad key={m.model_id} m={m} />
            ))}
          </div>
        </section>

        {/* ---------------- Erweiterungen ---------------- */}
        <section className="bg-eis py-16 sm:py-24">
          <div className={RAHMEN}>
            <Kopf etikett="Individuell erweiterbar" titel="Was darf Ihr neues Bad noch können?" />
            <div className="mt-10">
              <Erweiterungen />
            </div>
            <p className="mt-5 text-leise">Ausgewählte Erweiterungen werden in Ihrem individuellen Angebot berücksichtigt.</p>
          </div>
        </section>

        {/* ---------------- Ablauf ---------------- */}
        <section className="py-16 sm:py-24">
          <div className={RAHMEN}>
            <Kopf etikett="Ihr Weg zum neuen Bad" titel="Wir kümmern uns darum." />
            <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {ABLAUF.map((s, i) => (
                <li className="relative" key={s.titel}>
                  {/* Verbindungslinie zum nächsten Schritt */}
                  {i < ABLAUF.length - 1 && <span aria-hidden="true" className="absolute left-14 right-0 top-[22px] hidden h-0.5 bg-linie lg:block" />}
                  <span className="ziffern relative flex h-11 w-11 items-center justify-center rounded-full bg-royal font-bold text-white">{i + 1}</span>
                  <h3 className="kopf mt-5 text-[1.25rem] text-royal">{s.titel}</h3>
                  <p className="mt-1.5 text-leise">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------------- Anfrage ---------------- */}
        <section className="bg-royal py-16 text-white sm:py-24" id="anfrage">
          <div className={`${RAHMEN} grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start`}>
            <div>
              <Kopf etikett="Ihr neues Bad. Ihr persönlicher Festpreis." hell text="Bereiten Sie Ihre unverbindliche Anfrage vor." titel="Lassen Sie uns Ihr neues Bad besprechen." />
              <ol className="mt-8 space-y-4">
                {["Rückruf zur Abstimmung des Vor-Ort-Termins", "Aufmaß und technische Prüfung", "Vollständiges Festpreisangebot"].map((t, i) => (
                  <li className="flex items-center gap-3 font-semibold" key={t}>
                    <span className="ziffern flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/12 text-sm text-aqua">{i + 1}</span>
                    {t}
                  </li>
                ))}
              </ol>
              <p className="mt-10 text-white/85">Lieber direkt sprechen?</p>
              <a className="ziffern mt-1 inline-flex min-h-11 items-center gap-2 text-[1.6rem] font-bold tracking-[-0.02em] text-aqua" href={TELEFON_LINK}>
                <Telefonsymbol className="h-6 w-6" /> {TELEFON}
              </a>
            </div>
            <div className="rounded-karte bg-white p-5 text-tinte shadow-[0_30px_60px_-30px_rgb(3_20_50/0.55)] sm:p-9">
              <Leadformular mitAuswahl />
            </div>
          </div>
        </section>

        {/* ---------------- Region ---------------- */}
        <section className="py-16 sm:py-24">
          <div className={`${RAHMEN} grid items-center gap-10 lg:grid-cols-2`}>
            <div>
              <Kopf etikett="Regionale Kompetenz" titel="Badsanierung in Frankfurt am Main." />
              <p className="mt-5 text-lg leading-relaxed text-leise">
                Vom kleinen Badezimmer in einer Frankfurter Altbauwohnung bis zum großzügigen Familienbad im Einfamilienhaus. Wir planen Ihre
                Komplettbadsanierung passend zur vorhandenen Immobilie.
              </p>
              <p className="mt-5 font-semibold text-royal">RADEX Objektmanagement GmbH · Rödermark</p>
            </div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-karte">
              <Foto bild={BILDER.frankfurt} sizes="(min-width: 1024px) 640px, 100vw" />
            </div>
          </div>
        </section>

        {/* ---------------- Badwissen ---------------- */}
        <section className="bg-eis py-16 sm:py-24" id="wissen">
          <div className={`${RAHMEN} grid gap-10 lg:grid-cols-[0.8fr_1.2fr]`}>
            <div>
              <Kopf etikett="Badwissen & Planung" titel="Alles zur Komplettbadsanierung in Frankfurt." />
              <nav aria-label="Badwissen" className="mt-8 hidden lg:block">
                <ul className="space-y-1.5">
                  {WISSEN.map((w) => (
                    <li key={w.id}>
                      <a className="inline-flex gap-2 font-semibold text-royal hover:underline hover:underline-offset-4" href={`#${w.id}`}>
                        <Pfeil className="mt-1 h-4 w-4 shrink-0" />
                        {w.frage}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            <div className="overflow-hidden rounded-karte bg-white shadow-karte">
              {WISSEN.map((w) => (
                <details className="group border-b border-linie px-5 py-4 last:border-b-0 sm:px-7 sm:py-5" id={w.id} key={w.id} open>
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4">
                    <h3 className="kopf text-[1.12rem] text-royal sm:text-[1.2rem]">{w.frage}</h3>
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-eis text-[1.35rem] leading-none text-royal transition duration-[380ms] group-[&[open]:not([data-schliesst])]:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-2 leading-relaxed text-leise">{w.antwort}</p>
                  <a className="mt-2 inline-flex min-h-11 items-center gap-1 font-semibold text-royal underline underline-offset-4" href="#anfrage">
                    Festpreisangebot anfragen <Pfeil className="h-4 w-4" />
                  </a>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-nacht pb-28 pt-14 text-white sm:pb-14">
        <div className={`${RAHMEN} grid gap-8 lg:grid-cols-[1.4fr_1fr_1fr] lg:items-end`}>
          <div>
            <p className="kopf text-[2rem] font-extrabold sm:text-[2.6rem]">
              Altes Bad raus.
              <br />
              Neues Bad rein.
            </p>
            <div className="mt-6">
              <Wortmarke hell />
            </div>
            <p className="mt-1 text-white/80">Ein Angebot der RADEX Objektmanagement GmbH</p>
            {!PREISE_FREIGEGEBEN && <p className="mt-4 text-sm text-white/65">Vorschau · Beispielpreise noch nicht freigegeben · Fotos aus RADEX-Projekten</p>}
          </div>
          <div>
            <a className="ziffern inline-flex min-h-11 items-center gap-2 text-[1.5rem] font-bold tracking-[-0.02em] text-aqua" href={TELEFON_LINK}>
              <Telefonsymbol className="h-6 w-6" /> {TELEFON}
            </a>
          </div>
          <nav aria-label="Rechtliches" className="flex flex-wrap gap-x-6 gap-y-2 font-semibold text-white/85">
            <a className="inline-flex min-h-11 items-center hover:text-white" href={IMPRESSUM} rel="noopener">
              Impressum
            </a>
            <a className="inline-flex min-h-11 items-center hover:text-white" href={DATENSCHUTZ} rel="noopener">
              Datenschutz
            </a>
            <a className="inline-flex min-h-11 items-center hover:text-white" href="#anfrage">
              Kontakt
            </a>
          </nav>
        </div>
      </footer>

      {/* Telefon: Hauptaktion immer erreichbar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-linie bg-white p-3 sm:hidden">
        <a aria-label={`Anrufen: ${TELEFON}`} className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-full border-[1.5px] border-royal text-royal" href={TELEFON_LINK}>
          <Telefonsymbol />
        </a>
        <a className={`${TUERKIS} flex-1`} href="#anfrage">
          Festpreisangebot anfragen
        </a>
      </div>
    </Projektstand>
  );
}
