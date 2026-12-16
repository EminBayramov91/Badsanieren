"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { loesche, schreibeNotiz, setzeRueckruf, setzeStatus } from "@/crm/anfragen";
import { gibtEs } from "@/crm/datum";
import { meldeAb, meldeAn, nurAngemeldet } from "@/crm/sitzung";
import { istStatus } from "@/crm/status";

/* Jede Aktion prüft die Anmeldung selbst: sie lässt sich auch ohne die Seite
   aufrufen. */

const feld = (daten: FormData, name: string) => String(daten.get(name) ?? "").trim();

export async function anmelden(_: string | null, daten: FormData): Promise<string | null> {
  const fehler = await meldeAn(String(daten.get("passwort") ?? ""));
  if (fehler) return fehler;
  redirect("/crm");
}

export async function abmelden() {
  await meldeAb();
  redirect("/crm/anmelden");
}

export async function statusSetzen(daten: FormData) {
  await nurAngemeldet();
  const status = feld(daten, "status");
  if (istStatus(status)) await setzeStatus(feld(daten, "id"), status);
  revalidatePath("/crm", "layout");
}

export async function rueckrufSetzen(daten: FormData) {
  await nurAngemeldet();
  const tag = feld(daten, "tag");
  if (tag === "" || gibtEs(tag)) await setzeRueckruf(feld(daten, "id"), tag || null);
  revalidatePath("/crm", "layout");
}

export async function notizSchreiben(daten: FormData) {
  await nurAngemeldet();
  const text = feld(daten, "text").replace(/\r\n/g, "\n").slice(0, 4000);
  if (text) await schreibeNotiz(feld(daten, "id"), text);
  revalidatePath("/crm", "layout");
}

export async function anfrageLoeschen(daten: FormData) {
  await nurAngemeldet();
  await loesche(feld(daten, "id"));
  revalidatePath("/crm", "layout");
  const zurueck = feld(daten, "zurueck");
  redirect(/^\/crm(\?|$)/.test(zurueck) ? zurueck : "/crm");
}
