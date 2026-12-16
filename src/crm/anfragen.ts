import "server-only";

import { createHash, randomUUID } from "node:crypto";

import { tagInBerlin } from "@/crm/datum";
import { db } from "@/crm/db";
import { MARKE } from "@/crm/marke";
import type { StatusId } from "@/crm/status";

/* Jede Abfrage gilt nur für diese Website. Selbst wenn zwei Websites aus
   Versehen dieselbe Datenbank bekommen, sieht keine die Anfragen der anderen. */

export interface Anfrage {
  id: string;
  eingegangen: Date;
  betreff: string;
  name: string;
  telefon: string;
  email: string;
  nachricht: string;
  quelle: string;
  angaben: [string, string][];
  test: boolean;
  status: StatusId;
  rueckruf: string | null;
}

export interface Eintrag {
  id: string;
  zeit: Date;
  art: "notiz" | "status" | "rueckruf";
  text: string;
}

export type Ansicht = "heute" | "offen" | "fertig";

const FELDER = `id, eingegangen, betreff, name, telefon, email, nachricht, quelle, angaben, test, status, rueckruf::text as rueckruf`;
const OFFEN = `status in ('neu', 'kontakt', 'angebot')`;
/* Dran ist, was noch niemand angefasst hat, und jeder fällige Rückruf. */
const DRAN = `(${OFFEN} and (rueckruf <= $2::date or (status = 'neu' and rueckruf is null)))`;

export const SEITE = 100;

const istKennung = (id: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id);
const ziffern = (s: string) => s.replace(/\D/g, "");
/** Telefonnummern ohne Vorwahl-Schreibweise: +49 (0)171, 0049 171 und 0171 sind gleich. */
const rufnummer = (s: string) => ziffern(s).replace(/^((00)?49)?0?/, "");

export async function liste(ansicht: Ansicht, suche: string, grenze: number): Promise<Anfrage[]> {
  const d = await db();
  if (suche) {
    const muster = `%${suche.replace(/[\\%_]/g, "\\$&")}%`;
    const nummer = /^[\d\s+()/.-]+$/.test(suche) && rufnummer(suche).length >= 4 ? `%${rufnummer(suche)}%` : null;
    return d.frage<Anfrage>(
      `select ${FELDER} from anfragen
        where marke = $1
          and (name ilike $2 or email ilike $2 or telefon ilike $2 or betreff ilike $2 or nachricht ilike $2 or angaben::text ilike $2
               or ($3::text is not null and regexp_replace(telefon, '\\D', '', 'g') like $3))
        order by eingegangen desc limit $4`,
      [MARKE.id, muster, nummer, grenze],
    );
  }
  if (ansicht === "heute") {
    return d.frage<Anfrage>(`select ${FELDER} from anfragen where marke = $1 and ${DRAN} order by rueckruf asc nulls last, eingegangen desc limit $3`, [
      MARKE.id,
      tagInBerlin(),
      grenze,
    ]);
  }
  return d.frage<Anfrage>(
    `select ${FELDER} from anfragen where marke = $1 and ${ansicht === "offen" ? "" : "not "}(${OFFEN}) order by eingegangen desc limit $2`,
    [MARKE.id, grenze],
  );
}

export async function zahlen(): Promise<Record<Ansicht, number>> {
  const [z] = await (await db()).frage<Record<Ansicht, number>>(
    `select count(*) filter (where ${DRAN})::int as heute, count(*) filter (where ${OFFEN})::int as offen, count(*) filter (where not (${OFFEN}))::int as fertig
       from anfragen where marke = $1`,
    [MARKE.id, tagInBerlin()],
  );
  return z;
}

export async function lade(id: string): Promise<{ anfrage: Anfrage; verlauf: Eintrag[]; weitere: Anfrage[] } | null> {
  if (!istKennung(id)) return null;
  const d = await db();
  const [anfrage] = await d.frage<Anfrage>(`select ${FELDER} from anfragen where id = $1 and marke = $2`, [id, MARKE.id]);
  if (!anfrage) return null;
  const [verlauf, weitere] = await Promise.all([
    d.frage<Eintrag>(`select id::text as id, zeit, art, text from verlauf where anfrage = $1 order by zeit desc, verlauf.id desc`, [id]),
    d.frage<Anfrage>(
      `select ${FELDER} from anfragen
        where id <> $1 and marke = $2
          and (($3::text <> '' and lower(email) = lower($3)) or (length($4::text) >= 6 and regexp_replace(regexp_replace(telefon, '\\D', '', 'g'), '^((00)?49)?0?', '') = $4))
        order by eingegangen desc limit 20`,
      [id, MARKE.id, anfrage.email, rufnummer(anfrage.telefon)],
    ),
  ]);
  return { anfrage, verlauf, weitere };
}

/* -------------------------------- Bearbeiten ------------------------------ */

export async function setzeStatus(id: string, status: StatusId) {
  if (!istKennung(id)) return;
  await (await db()).frage(
    `with alt as (select id from anfragen where id = $1 and marke = $2 and status <> $3::text for update),
          neu as (update anfragen a set status = $3::text, geaendert = now(),
                         rueckruf = case when $3::text in ('auftrag', 'absage') then null else a.rueckruf end
                    from alt where a.id = alt.id)
     insert into verlauf (anfrage, art, text) select id, 'status', $3::text from alt`,
    [id, MARKE.id, status],
  );
}

export async function setzeRueckruf(id: string, tag: string | null) {
  if (!istKennung(id)) return;
  await (await db()).frage(
    `with alt as (select id from anfragen where id = $1 and marke = $2 and rueckruf is distinct from $3::date for update),
          neu as (update anfragen a set rueckruf = $3::date, geaendert = now() from alt where a.id = alt.id)
     insert into verlauf (anfrage, art, text) select id, 'rueckruf', coalesce($3::date::text, '') from alt`,
    [id, MARKE.id, tag],
  );
}

export async function schreibeNotiz(id: string, text: string) {
  if (!istKennung(id)) return;
  await (await db()).frage(`insert into verlauf (anfrage, art, text) select id, 'notiz', $3::text from anfragen where id = $1 and marke = $2`, [id, MARKE.id, text]);
}

/** Endgültig, mit Notizen und Verlauf. */
export async function loesche(id: string) {
  if (!istKennung(id)) return;
  await (await db()).frage(`delete from anfragen where id = $1 and marke = $2`, [id, MARKE.id]);
}

/* --------------------------------- Eingang -------------------------------- */

export type Eingang = Pick<Anfrage, "betreff" | "name" | "telefon" | "email" | "nachricht" | "quelle" | "angaben" | "test"> & { vorgang: string };

/**
 * Eine Anfrage ablegen. false heißt: genau diese liegt schon da, etwa nach
 * einem zweiten Klick oder einer abgerissenen Verbindung. Schreibt jemand mit
 * derselben Nummer etwas Neues, ist das eine neue Anfrage.
 */
export async function nimmAuf(e: Eingang): Promise<boolean> {
  const { vorgang, ...inhalt } = e;
  const abdruck = createHash("sha256").update(JSON.stringify(inhalt)).digest("hex").slice(0, 32);
  const neu = await (await db()).frage(
    `insert into anfragen (id, schluessel, marke, betreff, name, telefon, email, nachricht, quelle, angaben, test)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11) on conflict (schluessel) do nothing returning id`,
    [
      randomUUID(),
      [MARKE.id, vorgang || tagInBerlin(), abdruck].join(":"),
      MARKE.id,
      e.betreff,
      e.name,
      e.telefon,
      e.email,
      e.nachricht,
      e.quelle,
      JSON.stringify(e.angaben),
      e.test,
    ],
  );
  return neu.length > 0;
}
