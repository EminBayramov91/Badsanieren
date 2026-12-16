import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { db } from "@/crm/db";
import { MARKE } from "@/crm/marke";

/* ---------------------------------------------------------------------------
   Anmeldung

   Ein Passwort aus CRM_PASSWORT, mindestens zwölf Zeichen. Fehlt es, bleibt
   das CRM zu. Die Sitzung ist ein unterschriebenes Cookie und gilt nur für
   diese Website; wer das Passwort ändert, meldet damit alle ab.
--------------------------------------------------------------------------- */

/* Mit dem Namen der Website: Auf einem Rechner teilen sich alle Vorschauen
   (localhost) ihre Cookies, gleiche Namen würden einander abmelden. */
const COOKIE = `crm_${MARKE.id}`;
const PFAD = "/crm";
const DAUER = 12 * 60 * 60 * 1000;
const VERSUCHE = 10;

const gleich = (a: string, b: string) => {
  const [x, y] = [a, b].map((s) => createHash("sha256").update(s).digest());
  return timingSafeEqual(x, y);
};

function passwort(): string | null {
  const p = process.env.CRM_PASSWORT ?? "";
  return p.length >= 12 ? p : null;
}

const unterschrift = (p: string, ablauf: string) => createHmac("sha256", `crm:${p}`).update(`${MARKE.id}.${ablauf}`).digest("hex");

export async function angemeldet(): Promise<boolean> {
  const [ablauf, zeichen] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  const p = passwort();
  if (!p || !ablauf || !zeichen) return false;
  return gleich(zeichen, unterschrift(p, ablauf)) && Number(ablauf) > Date.now();
}

/** Für jede Seite und jede Aktion: ohne Anmeldung geht es zur Anmeldeseite. */
export async function nurAngemeldet() {
  if (!(await angemeldet())) redirect("/crm/anmelden");
}

/** Meldet an und gibt null zurück, sonst den Satz für das Formular. */
export async function meldeAn(eingabe: string): Promise<string | null> {
  const p = passwort();
  if (!p) return "Die Anmeldung ist noch nicht eingerichtet.";

  const kopf = await headers();
  const adresse = kopf.get("x-real-ip") ?? kopf.get("x-forwarded-for")?.split(",")[0].trim() ?? "unbekannt";
  const wer = createHash("sha256").update(`crm:${adresse}`).digest("hex").slice(0, 32);
  const d = await db();
  await d.frage("delete from fehlversuche where zeit < now() - interval '15 minutes'");
  const [{ zahl }] = await d.frage<{ zahl: number }>("select count(*)::int as zahl from fehlversuche where wer = $1", [wer]);
  if (zahl >= VERSUCHE) return "Zu viele Versuche. Bitte in 15 Minuten noch einmal.";

  if (!gleich(eingabe, p)) {
    await d.frage("insert into fehlversuche (wer) values ($1)", [wer]);
    return "Das Passwort stimmt nicht.";
  }

  const ablauf = String(Date.now() + DAUER);
  (await cookies()).set(COOKIE, `${ablauf}.${unterschrift(p, ablauf)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: PFAD,
    maxAge: DAUER / 1000,
  });
  return null;
}

export async function meldeAb() {
  (await cookies()).delete({ name: COOKIE, path: PFAD });
}
