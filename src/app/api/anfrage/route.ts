import { versende } from "@/lib/mail";

/* ---------------------------------------------------------------------------
   Anfrage annehmen — serverseitig prüfen, dann verschicken

   Pflicht: Telefon, Name, Postleitzahl, Bestätigung der Datenschutzhinweise.
   Fangfeld und Mindestzeit gegen automatische Einsendungen. Dieselbe
   Vorgangsnummer wird innerhalb einer Stunde nur einmal verschickt.
   Erfolg erst, wenn der Versand bestätigt ist.
--------------------------------------------------------------------------- */

const TELEFON = "06074 960620";

const zuletzt = new Map<string, number>();

function text(wert: unknown, max: number): string {
  return typeof wert === "string" ? wert.trim().slice(0, max) : "";
}

function maskiere(s: string): string {
  return s.replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[z] ?? z);
}

export async function POST(anfrage: Request) {
  let daten: Record<string, unknown>;
  try {
    daten = (await anfrage.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, meldung: "Die Anfrage war unvollständig. Bitte versuchen Sie es erneut." }, { status: 400 });
  }

  const name = text(daten.name, 80);
  const plz = text(daten.plz, 5);
  const telefon = text(daten.telefon, 40);
  const vorgang = text(daten.vorgang, 60);
  const quelle = text(daten.quelle, 300);
  const p = (typeof daten.projekt === "object" && daten.projekt ? daten.projekt : {}) as Record<string, unknown>;

  const fehler: Record<string, string> = {};
  if (!name) fehler.name = "Bitte tragen Sie Ihren Namen ein.";
  if (!/^\d{5}$/.test(plz)) fehler.plz = "Bitte geben Sie Ihre fünfstellige Postleitzahl an.";
  if (!/^[+()/\d\s.-]{6,}$/.test(telefon) || telefon.replace(/\D/g, "").length < 6) {
    fehler.telefon = "Bitte geben Sie eine Telefonnummer an, unter der wir Sie erreichen.";
  }
  if (daten.einwilligung !== true) fehler.datenschutz = "Bitte bestätigen Sie die Datenschutzhinweise.";
  if (Object.keys(fehler).length) return Response.json({ ok: false, fehler }, { status: 422 });

  /* Fangfeld gefüllt oder in unter drei Sekunden ausgefüllt: still annehmen */
  const begonnen = typeof daten.begonnen === "number" ? daten.begonnen : 0;
  if (text(daten.fangfeld, 200) || (begonnen && Date.now() - begonnen < 3000)) {
    return Response.json({ ok: true });
  }

  /* Doppelklick oder erneutes Senden nach Erfolg: nicht zweimal verschicken */
  if (vorgang) {
    const vorher = zuletzt.get(vorgang);
    if (vorher && Date.now() - vorher < 3_600_000) return Response.json({ ok: true });
  }

  const extras = Array.isArray(p.extras) ? p.extras.filter((e): e is string => typeof e === "string").slice(0, 10) : [];
  const zeilen: [string, string][] = (
    [
      ["Name", name],
      ["Telefon", telefon],
      ["Postleitzahl", plz],
      ["Vorhaben", text(p.umfang, 60)],
      ["Badgröße", text(p.groesse, 40)],
      ["Badpaket", text(p.paket, 40)],
      ["Erweiterungen", extras.join(", ")],
      ["Raumaufteilung ändern", text(p.grundriss, 40)],
      ["Gewünschter Zeitraum", text(p.zeit, 40)],
      ["Weitere Wünsche", text(p.notiz, 600)],
      ["Quelle", quelle],
      ["Vorgangsnummer", vorgang],
    ] as [string, string][]
  ).filter(([, w]) => w);

  const live = process.env.ANFRAGE_LIVE === "1";
  const betreff = `${live ? "" : "TESTANFRAGE – "}BADSANIEREN Frankfurt: Festpreisangebot ${text(p.paket, 40) || "Komplettbad"} – ${name}`;
  const ergebnis = await versende({
    betreff,
    text: zeilen.map(([k, w]) => `${k}: ${w}`).join("\n"),
    html: `<h2 style="font-family:Arial">BADSANIEREN – Anfrage Festpreisangebot</h2><table style="font-family:Arial;border-collapse:collapse">${zeilen
      .map(([k, w]) => `<tr><td style="padding:4px 12px 4px 0;color:#555">${maskiere(k)}</td><td style="padding:4px 0"><b>${maskiere(w)}</b></td></tr>`)
      .join("")}</table>`,
  });

  if (!ergebnis.zugestellt) {
    console.error(`Anfrage nicht zugestellt: ${ergebnis.grund}`);
    return Response.json(
      { ok: false, meldung: `Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder rufen Sie uns an unter ${TELEFON}.` },
      { status: 502 },
    );
  }

  if (vorgang) zuletzt.set(vorgang, Date.now());
  return Response.json({ ok: true });
}
