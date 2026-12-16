import { anCrm } from "@/lib/crm";
import { EXTRAS, GROESSEN, GRUNDRISSE, PAKETE, TECHNIK, UMFAENGE, WASCHARTEN, ZEITEN } from "@/lib/inhalt";
import { belegte, modell } from "@/lib/katalog";
import { versende, type Post } from "@/lib/mail";
import { MARKE } from "@/lib/marke";
import { preiszeile } from "@/lib/preise";
import { ERGEBNIS, REGELN, meter, pruefeRaum, schaetzeEin, zahl, type Raum } from "@/lib/raum";

/* ---------------------------------------------------------------------------
   Anfrage annehmen — serverseitig prüfen, dann verschicken

   Pflicht: Telefon, Name, Postleitzahl, Bestätigung der Datenschutzhinweise.
   Auswahlwerte gelten nur, wenn es sie auf der Seite gibt; die Einschätzung
   zum Raum rechnet der Server selbst. Fangfeld und Mindestzeit gegen
   automatische Einsendungen. Dieselbe Projektnummer wird innerhalb einer
   Stunde nur einmal verschickt. Erfolg erst, wenn die E-Mail verschickt ist
   oder die Anfrage im CRM liegt.
--------------------------------------------------------------------------- */

const STUNDE = 3_600_000;
/** der Browser verkleinert vorher; mehr nimmt auch Vercel nicht an */
const BILD_MAX = 2_000_000;

const zuletzt = new Map<string, number>();
const unterwegs = new Set<string>();

function text(wert: unknown, max: number): string {
  return typeof wert === "string" ? wert.trim().slice(0, max) : "";
}

function aus(wert: unknown, liste: string[]): string {
  return typeof wert === "string" && liste.includes(wert) ? wert : "";
}

function mehrere(wert: unknown, liste: string[]): string {
  return Array.isArray(wert) ? liste.filter((l) => wert.includes(l)).join(", ") : "";
}

function maskiere(s: string): string {
  return s.replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[z] ?? z);
}

/** am Inhalt erkennen, nicht am Dateinamen */
function bildtyp(b: Buffer): { typ: string; endung: string } | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { typ: "image/jpeg", endung: "jpg" };
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { typ: "image/png", endung: "png" };
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return { typ: "image/webp", endung: "webp" };
  return null;
}

function objekt(wert: unknown): Record<string, unknown> {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert) ? (wert as Record<string, unknown>) : {};
}

export async function POST(anfrage: Request) {
  let daten: Record<string, unknown>;
  let formular: FormData;
  try {
    formular = await anfrage.formData();
    daten = objekt(JSON.parse(String(formular.get("daten"))));
  } catch {
    return Response.json({ ok: false, meldung: "Die Anfrage war unvollständig. Bitte versuchen Sie es erneut." }, { status: 400 });
  }

  const name = text(daten.name, 80).replace(/\s+/g, " ");
  const plz = text(daten.plz, 5);
  const telefon = text(daten.telefon, 40);
  const email = text(daten.email, 254).toLowerCase();
  const projektId = text(daten.projekt_id, 60);
  const quelle = text(daten.quelle, 300);
  const p = objekt(daten.projekt);
  const r = objekt(p.raum);

  const fehler: Record<string, string> = {};
  if (!name) fehler.name = "Bitte tragen Sie Ihren Namen ein.";
  if (!/^\d{5}$/.test(plz)) fehler.plz = "Bitte geben Sie Ihre fünfstellige Postleitzahl an.";
  if (!/^[+()/\d\s.-]{6,}$/.test(telefon) || telefon.replace(/\D/g, "").length < 6) {
    fehler.telefon = "Bitte geben Sie eine Telefonnummer an, unter der wir Sie erreichen.";
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email)) fehler.email = "Diese E-Mail-Adresse sieht nicht vollständig aus.";
  if (daten.einwilligung !== true) fehler.datenschutz = "Bitte bestätigen Sie die Datenschutzhinweise.";
  if (Object.keys(fehler).length) return Response.json({ ok: false, fehler }, { status: 422 });

  const anhaenge: NonNullable<Post["anhaenge"]> = [];
  for (const [feld, bezeichnung] of [
    ["foto", "Badfoto"],
    ["skizze", "Zweites-Foto-oder-Skizze"],
  ] as const) {
    const datei = formular.get(feld);
    if (!(datei instanceof File) || !datei.size) continue;
    const inhalt = datei.size <= BILD_MAX ? Buffer.from(await datei.arrayBuffer()) : null;
    const art = inhalt && bildtyp(inhalt);
    if (!inhalt || !art) {
      return Response.json(
        { ok: false, meldung: "Ein Foto konnte nicht übernommen werden. Bitte wählen Sie ein anderes Bild oder senden Sie die Anfrage ohne Foto." },
        { status: 422 },
      );
    }
    anhaenge.push({ name: `${bezeichnung}.${art.endung}`, typ: art.typ, inhalt });
  }

  /* Fangfeld gefüllt oder in unter drei Sekunden ausgefüllt: still annehmen */
  const begonnen = typeof daten.begonnen === "number" ? daten.begonnen : 0;
  if (text(daten.fangfeld, 200) || (begonnen && Date.now() - begonnen < 3000)) {
    return Response.json({ ok: true });
  }

  /* Doppelklick oder erneutes Senden nach Erfolg: nicht zweimal verschicken */
  if (projektId) {
    const vorher = zuletzt.get(projektId);
    if (vorher && Date.now() - vorher < STUNDE) return Response.json({ ok: true });
    if (unterwegs.has(projektId)) {
      return Response.json({ ok: false, meldung: "Ihre Anfrage wird gerade gesendet. Bitte einen Moment Geduld." }, { status: 409 });
    }
  }

  const raum: Raum = {
    laenge: text(r.laenge, 12),
    breite: text(r.breite, 12),
    hoehe: text(r.hoehe, 12),
    rechteckig: r.rechteckig === "nein" ? "nein" : "ja",
    tuer: r.tuer === "aussen" || r.tuer === "innen" ? r.tuer : "",
  };
  const raumGueltig = !Object.keys(pruefeRaum(raum)).length;
  const raumAngaben = Boolean(raum.laenge || raum.breite || raum.hoehe || raum.rechteckig === "nein");
  const m = (wert: string) => {
    const n = meter(wert);
    return n ? `${zahl(n, 2)} m` : "–";
  };

  const paket = PAKETE.find((x) => x.id === p.paket);
  const bad = modell(text(p.modell, 40));
  const einschaetzung = bad && raumAngaben && raumGueltig ? schaetzeEin(raum, bad) : null;
  const live = process.env.ANFRAGE_LIVE === "1";

  const zeilen: [string, string][] = (
    [
      ["Name", name],
      ["Telefon", telefon],
      ["E-Mail", email],
      ["Postleitzahl", plz],
      ["Vorhaben", aus(p.umfang, UMFAENGE)],
      ["Badgröße", aus(p.groesse, GROESSEN)],
      ["Dusche / Badewanne", aus(p.wasch, WASCHARTEN)],
      ["Badpaket", paket ? `${paket.name} (${preiszeile(paket.preis)}, nicht verbindlich)` : ""],
      ["Modellbad", bad ? `${bad.working_name} · ${bad.model_id} · Revision ${bad.revision}` : p.modell === "anderes" ? "Anderer Stil gewünscht" : ""],
      ["Artikel im Modellbad", bad ? belegte(bad).map((x) => `${x.produkt.label} ${x.produkt.sku}`).join(", ") : ""],
      ["Erweiterungen", mehrere(p.extras, EXTRAS.map((e) => e.label))],
      ["Raumaufteilung ändern", aus(p.grundriss, GRUNDRISSE)],
      ["Gewünschter Zeitraum", aus(p.zeit, ZEITEN)],
      ["Raummaße (Länge × Breite × Höhe)", raumAngaben && raumGueltig ? `${m(raum.laenge)} × ${m(raum.breite)} × ${m(raum.hoehe)}` : ""],
      ["Raumform", raum.rechteckig === "nein" ? "Schrägen, Winkel oder Nischen" : ""],
      ["Badtür", raum.tuer === "aussen" ? "öffnet nach außen" : raum.tuer === "innen" ? "öffnet nach innen" : ""],
      [
        "Erste Einschätzung (automatisch)",
        einschaetzung ? `${ERGEBNIS[einschaetzung.art]}: ${einschaetzung.gruende.join(" ")} [Regeln Revision ${REGELN.revision}, Freigabe ausstehend]` : "",
      ],
      ["Technik zur Prüfung vorgemerkt", mehrere(p.technik, TECHNIK.map((t) => t.id))],
      ["Sanitär- und Elektroumfang", "offen – legt der Fachmann vor Ort fest"],
      ["Gestaltungsvorschlag", p.gestaltung === true ? "gewünscht – noch nicht erstellt" : ""],
      ["Fotos", anhaenge.map((a) => a.name).join(", ")],
      ["Weitere Wünsche", text(p.notiz, 600)],
      ["Datenschutzhinweise", `bestätigt (${MARKE.datenschutzStand})`],
      ["Status", "neue Anfrage, Rückruf offen"],
      ["Marke", `${MARKE.name} · ${MARKE.stadt} · ${MARKE.domain}`],
      ["Quelle", quelle],
      ["Projektnummer", projektId],
    ] as [string, string][]
  ).filter(([, w]) => w);

  if (projektId) unterwegs.add(projektId);
  /* Beide Wege zugleich. Angekommen ist die Anfrage, wenn einer klappt. Die
     Fotos selbst gehen nur mit der E-Mail. */
  const nichtInsCrm = new Set(["Fotos", "Status", "Marke", "Quelle", "Projektnummer"]);
  const [ergebnis, imCrm] = await Promise.all([
    versende({
      betreff: live ? `${MARKE.name} ${MARKE.stadt}: Festpreisangebot ${paket?.name ?? "Komplettbad"} – ${name}` : MARKE.testbetreff,
      text: zeilen.map(([k, w]) => `${k}: ${w}`).join("\n"),
      html: `<h2 style="font-family:Arial">${MARKE.name} – Anfrage Festpreisangebot</h2><table style="font-family:Arial;border-collapse:collapse">${zeilen
        .map(([k, w]) => `<tr><td style="padding:4px 12px 4px 0;color:#555;vertical-align:top">${maskiere(k)}</td><td style="padding:4px 0"><b>${maskiere(w)}</b></td></tr>`)
        .join("")}</table>`,
      antwortAn: email || undefined,
      anhaenge,
    }),
    anCrm({
      vorgang: projektId,
      betreff: `Festpreisangebot ${paket?.name ?? "Komplettbad"}`,
      name,
      telefon,
      email,
      quelle,
      angaben: [
        ...zeilen.filter(([k]) => !nichtInsCrm.has(k)),
        ...(anhaenge.length ? [["Fotos", `${anhaenge.map((a) => a.name).join(", ")} (liegen nur in der E-Mail)`] as [string, string]] : []),
      ],
      test: !live,
    }),
  ]).finally(() => unterwegs.delete(projektId));

  if (!ergebnis.zugestellt) console.error(`Anfrage nicht zugestellt: ${ergebnis.grund}`);
  if (!ergebnis.zugestellt && !imCrm) {
    return Response.json(
      { ok: false, meldung: `Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder rufen Sie uns an unter ${MARKE.telefon}.` },
      { status: 502 },
    );
  }

  if (projektId) zuletzt.set(projektId, Date.now());
  return Response.json({ ok: true });
}
