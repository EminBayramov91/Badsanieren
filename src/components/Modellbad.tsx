import { Foto } from "@/components/Teile";
import { BILDER, PAKETE } from "@/lib/inhalt";
import { belegte, masse, modellPreis, offene, type Modell, type Produkt } from "@/lib/katalog";
import { preiszeile } from "@/lib/preise";

/* ---------------------------------------------------------------------------
   Ein Modellbad mit seiner Artikelliste (Serverbauteil, steht ganz im HTML)

   Gezeigt werden nur Artikel, deren Nummer und Maße auf der verlinkten Seite
   nachgelesen sind. Herstellerfotos erst nach schriftlicher Erlaubnis — bis
   dahin führt der Link zum Produktbild beim Hersteller.
--------------------------------------------------------------------------- */

const GRUPPEN: { id: Produkt["gruppe"]; titel: string }[] = [
  { id: "waschplatz", titel: "Waschplatz" },
  { id: "wc", titel: "WC" },
  { id: "dusche", titel: "Dusche" },
  { id: "waerme", titel: "Wärme" },
  { id: "zubehoer", titel: "Zubehör" },
  { id: "flaechen", titel: "Wand und Boden" },
  { id: "einbau", titel: "Hinter der Wand" },
];

export function Modellbad({ m }: { m: Modell }) {
  const belegt = belegte(m);
  /* Befestigung, Abdichtung und Kleber wählt RADEX aus, nicht der Kunde */
  const offen = offene(m).filter((p) => p.produkt.gruppe !== "einbau");
  const paket = PAKETE.find((p) => p.id === m.category);
  return (
    <article className="mt-12 overflow-hidden rounded-karte border border-linie" id={`bad-${m.model_id}`}>
      <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
        <div className="bg-eis p-5 sm:p-8">
          <figure className="relative aspect-[4/3] overflow-hidden rounded-fliese">
            <Foto bild={BILDER.komfort} sizes="(min-width: 1024px) 460px, 100vw" />
            <figcaption className="absolute bottom-2 left-2 rounded-full bg-nacht/80 px-2.5 py-1 text-xs text-white">Beispielbild aus einem RADEX-Projekt, nicht dieses Modellbad</figcaption>
          </figure>
          <h3 className="kopf mt-6 text-[1.8rem] text-royal">{m.working_name}</h3>
          <p className="mt-1 font-semibold">
            {paket?.name} · Modellbad für etwa {m.reference_area_m2} m²
          </p>
          <p className="mt-3 text-leise">{m.beschreibung}</p>
          <p className="kopf ziffern mt-5 text-[1.5rem] text-royal">{preiszeile(modellPreis(m))}</p>
          <p className="mt-2 text-sm leading-relaxed text-leise">
            Beispielpreis. Verbindlicher Gesamtpreis nach Aufmaß und technischer Prüfung. Alle erforderlichen und vereinbarten Leistungen werden im Gesamtangebot
            berücksichtigt.
          </p>
          <p className="mt-4 border-l-4 border-tuerkis pl-4 font-semibold">Keine bestätigte Eignung ohne Aufmaß.</p>
        </div>

        <div className="p-5 sm:p-8">
          <p className="text-leise">Vorläufige Auswahl aus echten Produkten. RADEX bestätigt Artikel und Verfügbarkeit im Angebot.</p>
          {GRUPPEN.map((g) => {
            const teile = belegt.filter((p) => p.produkt.gruppe === g.id);
            if (!teile.length) return null;
            return (
              <section className="mt-6 first-of-type:mt-5" key={g.id}>
                <h4 className="font-bold text-royal">{g.titel}</h4>
                <ul>
                  {teile.map(({ produkt, menge }) => (
                    <li className="grid gap-x-6 gap-y-0.5 border-t border-linie py-3 first:mt-2 sm:grid-cols-[1fr_auto]" key={produkt.id}>
                      <span className="min-w-0">
                        <span className="block font-semibold leading-snug">
                          {produkt.manufacturer} {produkt.product_name}
                          {menge && menge > 1 ? ` (${menge} Stück)` : ""}
                        </span>
                        <span className="ziffern block text-sm text-leise">
                          {[produkt.label, `Art.-Nr. ${produkt.sku}`, masse(produkt)].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                      {produkt.source_url && (
                        <a
                          aria-label={`${produkt.manufacturer} ${produkt.product_name}: Produktseite öffnen`}
                          className="inline-flex min-h-11 items-center text-sm font-semibold text-royal underline underline-offset-4"
                          href={produkt.source_url}
                          rel="noopener nofollow"
                          target="_blank"
                        >
                          Produktseite
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {offen.length > 0 && (
            <p className="mt-6 rounded-fliese bg-eis p-4 text-sm leading-relaxed">
              <span className="font-semibold">Stimmen wir mit Ihnen ab:</span> {offen.map((p) => p.produkt.label).join(", ")}.
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
