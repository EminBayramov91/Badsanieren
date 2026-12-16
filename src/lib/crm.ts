import "server-only";

import { nimmAuf } from "@/crm/anfragen";
import { nurLokal } from "@/crm/db";

/* ---------------------------------------------------------------------------
   Jede Anfrage geht neben der E-Mail auch in das CRM dieser Website (/crm)

   Es liegt in der Datenbank aus DATABASE_URL. Fehlt sie, passiert hier
   nichts und es bleibt bei der E-Mail. Diese Funktion wirft nie. Ein zweiter
   Versuch ist ungefährlich: dieselbe Anfrage wird nur einmal abgelegt.
--------------------------------------------------------------------------- */

export interface CrmAnfrage {
  vorgang?: string;
  betreff: string;
  name: string;
  telefon?: string;
  email?: string;
  nachricht?: string;
  quelle?: string;
  angaben: [string, string][];
  test?: boolean;
}

export const crmBereit = () => Boolean(process.env.DATABASE_URL) || nurLokal();

/* Steuerzeichen raus: Postgres nimmt \0 nicht an. Zeilenumbrüche bleiben. */
const lang = (w: string | undefined, max: number) => (w ?? "").replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").trim().slice(0, max);
const zeile = (w: string | undefined, max: number) => lang(w, max).replace(/\s+/g, " ");

/** true, sobald die Anfrage im CRM liegt */
export async function anCrm(a: CrmAnfrage): Promise<boolean> {
  if (!crmBereit()) return false;
  const anfrage = {
    vorgang: zeile(a.vorgang, 80),
    betreff: zeile(a.betreff, 200) || "Anfrage",
    name: zeile(a.name, 120),
    telefon: zeile(a.telefon, 60),
    email: zeile(a.email, 254),
    nachricht: lang(a.nachricht, 5000),
    quelle: zeile(a.quelle, 300),
    angaben: a.angaben.map(([label, wert]): [string, string] => [zeile(label, 300), lang(wert, 4000)]).filter(([label, wert]) => label && wert),
    test: a.test === true,
  };
  let grund = "";
  for (let versuch = 0; versuch < 2; versuch++) {
    try {
      await nimmAuf(anfrage);
      return true;
    } catch (e) {
      grund = e instanceof Error ? e.message : "unbekannt";
    }
  }
  console.error(`[crm] Anfrage nicht abgelegt: ${grund}`);
  return false;
}
