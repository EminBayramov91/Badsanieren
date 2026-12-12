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
--------------------------------------------------------------------------- */

function Wortmarke({ hell = false, gross = false }: { hell?: boolean; gross?: boolean }) {
  return (
    <span className={`font-extrabold leading-none tracking-tight ${gross ? "text-[2rem] sm:text-[2.4rem]" : "text-[1.6rem] sm:text-[1.85rem]"} ${hell ? "text-white" : "text-royal"}`}>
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

function Kopf({ nummer, titel, text, hell = false }: { nummer?: string; titel: string; text?: string; hell?: boolean }) {
  return (
    <div className="max-w-[780px]">
      {nummer && <p className={`eyebrow ${hell ? "text-aqua" : "text-[#00857f]"}`}>{nummer}</p>}
      <h2 className={`display mt-3 text-[2rem] leading-[1.1] sm:text-[2.6rem] lg:text-[2.9rem] ${hell ? "text-white" : "text-tinte"}`}>{titel}</h2>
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
        <div className="bg-eis px-4 py-2 text-center text-xs font-semibold text-tinte/80">
          Vorschau · Beispielpreise noch nicht freigegeben · Fotos aus RADEX-Projekten
        </div>
      )}
      <div className="bg-royal px-4 py-2 text-center text-[0.8rem] font-semibold text-white">Komplettbadsanierung in Frankfurt und im Rhein-Main-Gebiet</div>

      <header className="sticky top-0 z-40 border-b border-linie/70 bg-white/95 backdrop-blur">
        <div className={`${RAHMEN} flex h-[72px] items-center justify-between gap-4`}>
          <a aria-label="badsanieren. – zum Seitenanfang" className="flex flex-col" href="#inhalt">
            <Wortmarke />
            <span className="mt-1 hidden text-[0.62rem] font-extrabold tracking-[0.2em] text-tinte/70 sm:block">KOMPLETT. PLANBAR. FACHGERECHT.</span>
          </a>
          <nav aria-label="Hauptnavigation" className="hidden items-center gap-7 text-[0.95rem] font-bold lg:flex">
            <a className="hover:text-royal" href="#pakete">
              Badpakete
            </a>
            <a className="hover:text-royal" href="#beratung">
              LiveBeratung
            </a>
            <a className="hover:text-royal" href="#leistungen">
              Leistungen
            </a>
            <a className="hover:text-royal" href="#wissen">
              Badwissen
            </a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <a
              aria-label={`Anrufen: ${TELEFON}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-linie px-3 font-bold text-royal hover:border-royal"
              href={TELEFON_LINK}
            >
              <Telefonsymbol />
              <span className="hidden md:inline">{TELEFON}</span>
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
        {/* ---------------- Hero ---------------- */}
        <section className="relative overflow-hidden bg-royal text-white">
          <span aria-hidden="true" className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-tuerkis/20 blur-3xl" />
          <span aria-hidden="true" className="absolute -bottom-52 left-1/3 h-[420px] w-[420px] rounded-full bg-[#1c56c4]/50 blur-3xl" />
          <div className={`${RAHMEN} relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-20`}>
            <div>
              <p className="eyebrow text-aqua">Ihr Bad. Unsere Verantwortung.</p>
              <h1 className="mt-3 text-sm font-bold text-white/85 sm:text-base">Komplettbadsanierung in Frankfurt am Main – zum vereinbarten Festpreis</h1>
              <p className="display mt-4 text-[2.7rem] leading-[1.02] sm:text-[3.6rem] lg:text-[4.3rem]">
                Altes Bad raus.
                <br />
                Neues Bad rein.
              </p>
              <p className="mt-4 text-[1.45rem] font-extrabold leading-snug text-aqua sm:text-[1.8rem]">
                Ein Ansprechpartner.
                <br />
                Ein verbindlicher Festpreis.
              </p>
              <p className="mt-5 max-w-[560px] text-lg leading-relaxed text-white/90">
                Von der ersten Planung bis zur letzten Fliese. Ihre komplette Badsanierung aus einer Hand.
              </p>

              <div className="mt-7 flex flex-wrap items-end gap-x-6 gap-y-2">
                <div>
                  <p className="text-sm font-semibold text-white/80">Geplante Einstiegspakete ab</p>
                  <p className="display text-[3rem] leading-none text-aqua sm:text-[3.5rem]">{euro(ab)}</p>
                </div>
                {!PREISE_FREIGEGEBEN && (
                  <p className="max-w-[280px] pb-1 text-xs leading-relaxed text-white/75">
                    Beispielpreis. Verbindlicher Gesamtpreis nach Aufmaß und technischer Prüfung.
                  </p>
                )}
              </div>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                <a className={`${TUERKIS} min-h-14 px-7 text-lg`} href="#pakete">
                  Jetzt mein neues Bad planen <Pfeil />
                </a>
              </div>
              <div className="mt-5 max-w-[460px]">
                <HeroSprechen />
              </div>
            </div>

            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] border-[6px] border-white/15 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)] lg:aspect-[5/6]">
                <Foto bild={BILDER.hero} sizes="(min-width: 1024px) 600px, 100vw" zuerst />
              </div>
              <div className="absolute -bottom-5 left-4 right-4 rounded-2xl bg-white p-4 text-tinte shadow-[0_20px_40px_-20px_rgb(0_0_0/0.5)] sm:left-auto sm:right-6 sm:w-[300px]">
                <p className="text-sm font-extrabold text-royal">Komplett heißt komplett</p>
                <p className="mt-1 text-sm leading-snug text-tinte/80">Erforderliche Sanitär- und Elektroarbeiten sind nach der Prüfung im Festpreisangebot enthalten.</p>
              </div>
            </div>
          </div>
        </section>

        <div className="bg-tuerkis px-4 py-4 text-center font-extrabold text-tinte">
          <span className="inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            <span>Alle Gewerke</span>
            <span aria-hidden="true">·</span>
            <span>Festpreis nach Prüfung</span>
            <span aria-hidden="true">·</span>
            <span>Ein Ansprechpartner</span>
          </span>
        </div>

        {/* ---------------- Pakete ---------------- */}
        <section className="py-16 sm:py-20" id="pakete">
          <div className={RAHMEN}>
            <Kopf
              nummer="01 / Unsere Komplettbadpakete"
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
        <section className="relative overflow-hidden bg-gradient-to-b from-royal to-[#0a2a6b] py-16 text-white sm:py-20" id="beratung">
          <div className={RAHMEN}>
            <div className="mb-8 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
              <Kopf hell nummer="Digitale Badberatung · KI-gestützt" titel="Ihr neues Bad beginnt mit einem Gespräch." />
              <p className="max-w-[420px] text-white/85">
                Klicken Sie sich durch ein paar kurze Fragen – oder sprechen Sie einfach mit dem Berater. Ihre Auswahl landet direkt in Ihrer Anfrage.
              </p>
            </div>
            <Monitor />
          </div>
        </section>

        {/* ---------------- Leistungen ---------------- */}
        <section className="bg-eis py-16 sm:py-20" id="leistungen">
          <div className={RAHMEN}>
            <Kopf nummer="02 / Komplett heißt komplett" titel="Nicht nur ein neues Bad. Eine vollständige Sanierung." />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {LEISTUNGEN.map((l, i) => (
                <article className="overflow-hidden rounded-2xl bg-white shadow-[0_18px_40px_-30px_rgb(8_46_83/0.5)]" key={l.titel}>
                  <div className="relative aspect-[16/10]">
                    <Foto bild={l.bild} sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw" />
                    <span className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-extrabold text-royal shadow">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-extrabold">{l.titel}</h3>
                    <p className="mt-1 text-tinte/80">{l.text}</p>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-8 grid gap-6 rounded-3xl bg-royal p-7 text-white sm:p-9 lg:grid-cols-[auto_1fr] lg:items-center">
              <h3 className="display text-2xl sm:text-[1.9rem]">Unser Festpreisprinzip</h3>
              <div className="space-y-2 text-white/90 lg:border-l lg:border-white/20 lg:pl-8">
                <p>
                  Nach der technischen Prüfung erhalten Sie ein vollständiges Angebot für den vereinbarten Leistungsumfang. Erforderliche Sanitär- und
                  Elektroarbeiten werden dabei berücksichtigt.
                </p>
                <p>Zusätzliche Kundenwünsche und Änderungen werden vor der Ausführung gesondert vereinbart.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- Ausstattung ---------------- */}
        <section className="py-16 sm:py-20">
          <div className={RAHMEN}>
            <Kopf nummer="03 / Ausstattung & Produkte" titel="Qualität, die Sie jeden Tag erleben." />
            <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-6">
              {PRODUKTE.map((p) => (
                <figure className="group overflow-hidden rounded-2xl border border-linie bg-white" key={p.titel}>
                  <div className="relative aspect-square">
                    <Foto bild={p.bild} className="transition-transform duration-700 group-hover:scale-105" sizes="(min-width: 1024px) 210px, 50vw" />
                  </div>
                  <figcaption className="p-3 font-extrabold">{p.titel}</figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-4 text-sm text-tinte/70">
              Beispielbilder aus RADEX-Projekten. Konkrete Markenprodukte und Artikeldaten ergänzen wir nach Freigabe durch den Hersteller.
            </p>
          </div>
        </section>

        {/* ---------------- Erweiterungen ---------------- */}
        <section className="bg-eis py-16 sm:py-20">
          <div className={RAHMEN}>
            <Kopf nummer="05 / Individuell erweiterbar" titel="Was darf Ihr neues Bad noch können?" />
            <div className="mt-10">
              <Erweiterungen />
            </div>
            <p className="mt-5 text-tinte/80">Ausgewählte Erweiterungen werden in Ihrem individuellen Angebot berücksichtigt.</p>
          </div>
        </section>

        {/* ---------------- Ablauf ---------------- */}
        <section className="py-16 sm:py-20">
          <div className={RAHMEN}>
            <Kopf nummer="06 / Ihr Weg zum neuen Bad" titel="Wir kümmern uns darum." />
            <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {ABLAUF.map((s, i) => (
                <li className="relative rounded-2xl border border-linie bg-white p-6" key={s.titel}>
                  <span className="display block text-[2.6rem] leading-none text-tuerkis">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 text-xl font-extrabold">{s.titel}</h3>
                  <p className="mt-1 text-tinte/80">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------------- Anfrage ---------------- */}
        <section className="bg-royal py-16 text-white sm:py-20" id="anfrage">
          <div className={`${RAHMEN} grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start`}>
            <div>
              <Kopf hell text="Bereiten Sie Ihre unverbindliche Anfrage vor." titel="Ihr neues Bad. Ihr persönlicher Festpreis." />
              <ul className="mt-8 space-y-3">
                {["Rückruf zur Abstimmung des Vor-Ort-Termins", "Aufmaß und technische Prüfung", "Vollständiges Festpreisangebot"].map((t) => (
                  <li className="flex items-center gap-3 font-semibold" key={t}>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-tuerkis text-tinte">
                      <Haken />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <p className="mt-8 text-white/85">
                Lieber direkt sprechen?{" "}
                <a className="font-extrabold text-aqua underline underline-offset-4" href={TELEFON_LINK}>
                  {TELEFON}
                </a>
              </p>
            </div>
            <div className="rounded-3xl bg-white p-6 text-tinte shadow-[0_40px_80px_-40px_rgb(0_0_0/0.6)] sm:p-8">
              <Leadformular mitAuswahl />
            </div>
          </div>
        </section>

        {/* ---------------- Region ---------------- */}
        <section className="py-16 sm:py-20">
          <div className={`${RAHMEN} grid items-center gap-10 lg:grid-cols-2`}>
            <div>
              <Kopf nummer="08 / Regionale Kompetenz" titel="Badsanierung in Frankfurt am Main." />
              <p className="mt-5 text-lg leading-relaxed text-tinte/85">
                Vom kleinen Badezimmer in einer Frankfurter Altbauwohnung bis zum großzügigen Familienbad im Einfamilienhaus. Wir planen Ihre
                Komplettbadsanierung passend zur vorhandenen Immobilie.
              </p>
              <p className="mt-5 font-bold text-royal">RADEX Objektmanagement GmbH · Rödermark</p>
            </div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl">
              <Foto bild={BILDER.frankfurt} sizes="(min-width: 1024px) 640px, 100vw" />
            </div>
          </div>
        </section>

        {/* ---------------- Badwissen ---------------- */}
        <section className="bg-eis py-16 sm:py-20" id="wissen">
          <div className={`${RAHMEN} grid gap-10 lg:grid-cols-[0.8fr_1.2fr]`}>
            <div>
              <Kopf nummer="09 / Badwissen & Planung" titel="Alles zur Komplettbadsanierung in Frankfurt." />
              <nav aria-label="Badwissen" className="mt-8 hidden lg:block">
                <ul className="space-y-2">
                  {WISSEN.map((w) => (
                    <li key={w.id}>
                      <a className="inline-flex gap-2 font-semibold text-royal hover:underline" href={`#${w.id}`}>
                        <Pfeil className="mt-1 h-4 w-4 shrink-0" />
                        {w.frage}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            <div className="space-y-3">
              {WISSEN.map((w) => (
                <details className="group rounded-2xl bg-white p-5 shadow-[0_12px_30px_-26px_rgb(8_46_83/0.6)] open:shadow-[0_18px_40px_-26px_rgb(8_46_83/0.6)]" id={w.id} key={w.id} open>
                  <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-4 text-lg font-extrabold">
                    <h3>{w.frage}</h3>
                    <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-eis text-royal transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-tinte/85">{w.antwort}</p>
                  <a className="mt-3 inline-flex min-h-11 items-center gap-1 font-bold text-royal underline underline-offset-4" href="#anfrage">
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
            <p className="display text-[2rem] leading-tight sm:text-[2.6rem]">Altes Bad raus. Neues Bad rein.</p>
            <div className="mt-5">
              <Wortmarke hell />
            </div>
            <p className="mt-2 text-white/80">Ein Angebot der RADEX Objektmanagement GmbH</p>
          </div>
          <div>
            <a className="inline-flex min-h-11 items-center gap-2 text-xl font-extrabold text-aqua" href={TELEFON_LINK}>
              <Telefonsymbol /> {TELEFON}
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
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-linie bg-white/95 p-3 backdrop-blur sm:hidden">
        <a aria-label={`Anrufen: ${TELEFON}`} className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-linie text-royal" href={TELEFON_LINK}>
          <Telefonsymbol />
        </a>
        <a className={`${TUERKIS} flex-1`} href="#anfrage">
          Festpreisangebot anfragen
        </a>
      </div>
    </Projektstand>
  );
}
