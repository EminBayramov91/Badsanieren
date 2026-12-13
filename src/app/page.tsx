import { Erweiterungen, HeroSprechen, Leadformular, Monitor, Paketkarten, Projektstand } from "@/components/Badberatung";
import { Foto, Haken, Pfeil, TUERKIS } from "@/components/Teile";
import {
  ABLAUF,
  BILDER,
  DATENSCHUTZ,
  IMPRESSUM,
  LEISTUNGEN,
  PREISE_FREIGEGEBEN,
  PREISHINWEIS,
  PRODUKTE,
  TELEFON,
  TELEFON_LINK,
  WISSEN,
  euro,
} from "@/lib/inhalt";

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
    <span className={`schmal font-extrabold tracking-tight ${gross ? "text-[2.4rem] sm:text-[2.8rem]" : "text-[1.85rem] sm:text-[2.1rem]"} ${hell ? "text-white" : "text-royal"}`}>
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
      <h2 className={`schmal mt-2 text-[2.3rem] sm:text-[3rem] lg:text-[3.4rem] ${hell ? "text-white" : "text-royal"}`}>{titel}</h2>
      {text && <p className={`mt-4 text-lg leading-relaxed ${hell ? "text-white/85" : "text-tinte/80"}`}>{text}</p>}
    </div>
  );
}

const RAHMEN = "mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8";

export default function Startseite() {
  const ab = 9999;
  return (
    <Projektstand>
      {!PREISE_FREIGEGEBEN && (
        <div className="bg-eis px-4 py-1.5 text-center text-xs font-medium text-tinte/80">
          Vorschau · Beispielpreise noch nicht freigegeben · Fotos aus RADEX-Projekten
        </div>
      )}
      <div className="bg-royal-tief px-4 py-1.5 text-center text-sm font-medium text-white/90">Komplettbadsanierung in Frankfurt und im Rhein-Main-Gebiet</div>

      <header className="sticky top-0 z-40 border-b border-linie bg-white">
        <div className={`${RAHMEN} flex h-[72px] items-center justify-between gap-4`}>
          <a aria-label="badsanieren. – zum Seitenanfang" className="flex flex-col" href="#inhalt">
            <Wortmarke />
            <span className="etikett -mt-0.5 hidden text-[0.68rem] tracking-[0.18em] text-tinte/65 sm:block">Komplett. Planbar. Fachgerecht.</span>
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
              <span className="schmal hidden text-[1.45rem] md:inline">{TELEFON}</span>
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
        {/* ---------------- Hero: links die Aussage, rechts das Bad bis an den Rand ---------------- */}
        <section className="relative bg-royal text-white">
          <div className={`${RAHMEN} relative`}>
            <div className="py-12 sm:py-16 lg:w-[54%] lg:py-20 lg:pr-12">
              <p className="etikett text-aqua">Ihr Bad. Unsere Verantwortung.</p>
              <h1 className="mt-3 max-w-[560px] text-base font-semibold text-white/85 sm:text-lg">Komplettbadsanierung in Frankfurt am Main – zum vereinbarten Festpreis</h1>
              <p className="schmal mt-5 text-[3.4rem] font-extrabold uppercase leading-[0.92] sm:text-[4.6rem] xl:text-[5.4rem]">
                Altes Bad raus.
                <br />
                Neues Bad rein.
              </p>
              <p className="schmal mt-5 text-[1.8rem] leading-[1.08] text-aqua sm:text-[2.2rem]">
                Ein Ansprechpartner.
                <br />
                Ein verbindlicher Festpreis.
              </p>
              <p className="mt-5 max-w-[520px] text-lg leading-relaxed text-white/90">
                Von der ersten Planung bis zur letzten Fliese. Ihre komplette Badsanierung aus einer Hand.
              </p>

              <div className="mt-8 flex flex-wrap items-end gap-x-6 gap-y-3 border-t border-white/20 pt-6">
                <div>
                  <p className="text-sm font-medium text-white/80">Geplante Einstiegspakete ab</p>
                  <p className="schmal mt-1 text-[3.6rem] font-extrabold leading-none text-aqua sm:text-[4.2rem]">{euro(ab)}</p>
                </div>
                {!PREISE_FREIGEGEBEN && (
                  <p className="max-w-[260px] pb-1.5 text-sm leading-snug text-white/75">
                    Beispielpreis. Verbindlicher Gesamtpreis nach Aufmaß und technischer Prüfung.
                  </p>
                )}
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-stretch">
                <a className={`${TUERKIS} min-h-14 px-7 text-lg`} href="#pakete">
                  Jetzt mein neues Bad planen <Pfeil />
                </a>
                <HeroSprechen />
              </div>
            </div>
          </div>

          <figure className="relative aspect-[4/3] w-full sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[44%]">
            <Foto bild={BILDER.hero} sizes="(min-width: 1024px) 44vw, 100vw" zuerst />
            <figcaption className="absolute bottom-0 left-0 bg-nacht/85 px-3 py-1.5 text-xs font-medium text-white">Beispielbild aus einem RADEX-Projekt</figcaption>
          </figure>
        </section>

        <div className="bg-tuerkis text-tinte">
          <ul className={`${RAHMEN} etikett flex flex-wrap items-center justify-center gap-x-8 gap-y-1 py-3.5 text-[1.05rem] sm:justify-between lg:justify-center lg:gap-x-16`}>
            <li>Alle Gewerke</li>
            <li aria-hidden="true" className="hidden h-5 w-px bg-tinte/40 sm:block" />
            <li>Festpreis nach Prüfung</li>
            <li aria-hidden="true" className="hidden h-5 w-px bg-tinte/40 sm:block" />
            <li>Ein Ansprechpartner</li>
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
              {!PREISE_FREIGEGEBEN && "Vorläufige Kalkulationsvorschläge. "}
              {PREISHINWEIS}
            </p>
          </div>
        </section>

        {/* ---------------- Berater ---------------- */}
        <section className="bg-royal py-16 text-white sm:py-24" id="beratung">
          <div className={RAHMEN}>
            <div className="mb-8 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
              <Kopf etikett="Digitale Badberatung · KI-gestützt" hell titel="Ihr neues Bad beginnt mit einem Gespräch." />
              <p className="max-w-[420px] text-white/85">
                Klicken Sie sich durch ein paar kurze Fragen – oder sprechen Sie einfach mit dem Berater. Ihre Auswahl landet direkt in Ihrer Anfrage.
              </p>
            </div>
            <Monitor />
          </div>
        </section>

        {/* ---------------- Leistungen: der Umfang wie im Angebot ---------------- */}
        <section className="bg-eis py-16 sm:py-24" id="leistungen">
          <div className={RAHMEN}>
            <Kopf etikett="Komplett heißt komplett" titel="Nicht nur ein neues Bad. Eine vollständige Sanierung." />

            <div className="mt-10 overflow-hidden rounded-fliese border border-linie bg-white">
              <div className="flex items-center justify-between gap-4 border-b-2 border-royal px-4 py-3 sm:px-6">
                <p className="etikett text-royal">Leistungsumfang Komplettbadsanierung</p>
                <p className="etikett hidden text-tinte/60 md:block">Im Festpreis</p>
              </div>
              <ol>
                {LEISTUNGEN.map((l, i) => (
                  <li
                    className="grid grid-cols-[104px_1fr] items-center gap-x-4 gap-y-1 border-b border-linie px-4 py-4 last:border-b-0 sm:grid-cols-[150px_1fr] sm:px-6 md:grid-cols-[56px_190px_1fr_170px] md:gap-x-6"
                    key={l.titel}
                  >
                    <span className="schmal hidden text-[1.9rem] text-royal md:block">{String(i + 1).padStart(2, "0")}</span>
                    <span className="relative row-span-2 block aspect-[4/3] overflow-hidden rounded-fliese md:row-span-1">
                      <Foto bild={l.bild} sizes="(min-width: 768px) 190px, 150px" />
                    </span>
                    <span className="min-w-0">
                      <span className="etikett block text-[0.75rem] text-tinte/55 md:hidden">Pos. {String(i + 1).padStart(2, "0")}</span>
                      <h3 className="schmal text-[1.55rem] sm:text-[1.75rem]">{l.titel}</h3>
                      <span className="mt-0.5 block text-tinte/80">{l.text}</span>
                    </span>
                    <span className="col-start-2 flex items-center gap-2 font-semibold text-tuerkis-text md:col-start-auto md:justify-end">
                      <Haken className="h-5 w-5" />
                      enthalten
                    </span>
                  </li>
                ))}
              </ol>
              <div className="grid gap-4 bg-royal px-4 py-6 text-white sm:px-6 lg:grid-cols-[260px_1fr] lg:gap-10 lg:py-8">
                <h3 className="schmal text-[1.9rem] text-aqua">Unser Festpreisprinzip</h3>
                <div className="space-y-2 text-white/90">
                  <p>
                    Nach der technischen Prüfung erhalten Sie ein vollständiges Angebot für den vereinbarten Leistungsumfang. Erforderliche Sanitär- und
                    Elektroarbeiten werden dabei berücksichtigt.
                  </p>
                  <p>Zusätzliche Kundenwünsche und Änderungen werden vor der Ausführung gesondert vereinbart.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- Ausstattung: Fotos wie Fliesen, mit Fuge ---------------- */}
        <section className="py-16 sm:py-24">
          <div className={RAHMEN}>
            <Kopf etikett="Ausstattung & Produkte" titel="Qualität, die Sie jeden Tag erleben." />
            <ul className="mt-10 grid grid-cols-2 gap-[3px] lg:grid-cols-3">
              {PRODUKTE.map((p) => (
                <li className="relative aspect-[4/3]" key={p.titel}>
                  <Foto bild={p.bild} sizes="(min-width: 1024px) 440px, 50vw" />
                  <span className="schmal absolute bottom-0 left-0 bg-white px-3 py-1.5 text-[1.2rem] text-royal sm:px-4 sm:text-[1.4rem]">{p.titel}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-tinte/70">
              Beispielbilder aus RADEX-Projekten. Konkrete Markenprodukte und Artikeldaten ergänzen wir nach Freigabe durch den Hersteller.
            </p>
          </div>
        </section>

        {/* ---------------- Erweiterungen ---------------- */}
        <section className="bg-eis py-16 sm:py-24">
          <div className={RAHMEN}>
            <Kopf etikett="Individuell erweiterbar" titel="Was darf Ihr neues Bad noch können?" />
            <div className="mt-10">
              <Erweiterungen />
            </div>
            <p className="mt-5 text-tinte/80">Ausgewählte Erweiterungen werden in Ihrem individuellen Angebot berücksichtigt.</p>
          </div>
        </section>

        {/* ---------------- Ablauf ---------------- */}
        <section className="py-16 sm:py-24">
          <div className={RAHMEN}>
            <Kopf etikett="Ihr Weg zum neuen Bad" titel="Wir kümmern uns darum." />
            <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
              {ABLAUF.map((s, i) => (
                <li className="relative border-t-[3px] border-royal pt-5 lg:pr-8" key={s.titel}>
                  <span aria-hidden="true" className="absolute -top-[9px] left-0 h-[15px] w-[15px] rounded-full border-[3px] border-royal bg-white" />
                  <p className="etikett text-tuerkis-text">Schritt {i + 1}</p>
                  <h3 className="schmal mt-1 text-[1.75rem] text-royal">{s.titel}</h3>
                  <p className="mt-1 text-tinte/80">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------------- Anfrage ---------------- */}
        <section className="bg-royal py-16 text-white sm:py-24" id="anfrage">
          <div className={`${RAHMEN} grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start`}>
            <div>
              <Kopf hell text="Bereiten Sie Ihre unverbindliche Anfrage vor." titel="Ihr neues Bad. Ihr persönlicher Festpreis." />
              <ol className="mt-8 space-y-4 border-l-2 border-aqua/60 pl-5">
                {["Rückruf zur Abstimmung des Vor-Ort-Termins", "Aufmaß und technische Prüfung", "Vollständiges Festpreisangebot"].map((t) => (
                  <li className="font-semibold" key={t}>
                    {t}
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-white/85">Lieber direkt sprechen?</p>
              <a className="schmal mt-1 inline-flex min-h-11 items-center gap-2 text-[2rem] text-aqua" href={TELEFON_LINK}>
                <Telefonsymbol className="h-7 w-7" /> {TELEFON}
              </a>
            </div>
            <div className="rounded-fliese bg-white p-5 text-tinte sm:p-8">
              <Leadformular mitAuswahl />
            </div>
          </div>
        </section>

        {/* ---------------- Region ---------------- */}
        <section className="py-16 sm:py-24">
          <div className={`${RAHMEN} grid items-center gap-10 lg:grid-cols-2`}>
            <div>
              <Kopf etikett="Regionale Kompetenz" titel="Badsanierung in Frankfurt am Main." />
              <p className="mt-5 text-lg leading-relaxed text-tinte/85">
                Vom kleinen Badezimmer in einer Frankfurter Altbauwohnung bis zum großzügigen Familienbad im Einfamilienhaus. Wir planen Ihre
                Komplettbadsanierung passend zur vorhandenen Immobilie.
              </p>
              <p className="mt-5 font-semibold text-royal">RADEX Objektmanagement GmbH · Rödermark</p>
            </div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-fliese">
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
            <div className="rounded-fliese border border-linie bg-white">
              {WISSEN.map((w) => (
                <details className="group border-b border-linie px-5 py-4 last:border-b-0 sm:px-6" id={w.id} key={w.id} open>
                  <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
                    <h3 className="schmal text-[1.45rem] text-royal">{w.frage}</h3>
                    <span aria-hidden="true" className="schmal flex h-8 w-8 shrink-0 items-center justify-center text-[1.6rem] text-royal transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 leading-relaxed text-tinte/85">{w.antwort}</p>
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
            <p className="schmal text-[2.4rem] font-extrabold uppercase leading-[0.95] sm:text-[3rem]">
              Altes Bad raus.
              <br />
              Neues Bad rein.
            </p>
            <div className="mt-6">
              <Wortmarke hell />
            </div>
            <p className="mt-1 text-white/80">Ein Angebot der RADEX Objektmanagement GmbH</p>
          </div>
          <div>
            <a className="schmal inline-flex min-h-11 items-center gap-2 text-[1.9rem] text-aqua" href={TELEFON_LINK}>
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
        <a aria-label={`Anrufen: ${TELEFON}`} className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-fliese border-2 border-royal text-royal" href={TELEFON_LINK}>
          <Telefonsymbol />
        </a>
        <a className={`${TUERKIS} flex-1`} href="#anfrage">
          Festpreisangebot anfragen
        </a>
      </div>
    </Projektstand>
  );
}
