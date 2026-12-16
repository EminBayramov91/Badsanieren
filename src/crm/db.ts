import "server-only";

/* ---------------------------------------------------------------------------
   Die Datenbank

   Auf dem Server Postgres über DATABASE_URL. Auf diesem Rechner, solange die
   Variable fehlt, dieselbe Datenbank als Ordner .data/ mit erfundenen
   Beispielen. Im Betrieb gibt es diesen Ersatz nicht: ohne DATABASE_URL
   bleibt das CRM zu, statt Anfragen an einem flüchtigen Ort abzulegen.
--------------------------------------------------------------------------- */

export interface Datenbank {
  frage<T>(sql: string, werte?: unknown[]): Promise<T[]>;
}

const TABELLEN = `
  create table if not exists anfragen (
    id          uuid primary key,
    schluessel  text not null unique,
    marke       text not null,
    eingegangen timestamptz not null default now(),
    geaendert   timestamptz not null default now(),
    betreff     text not null,
    name        text not null,
    telefon     text not null,
    email       text not null,
    nachricht   text not null,
    quelle      text not null,
    angaben     jsonb not null,
    test        boolean not null default false,
    status      text not null default 'neu',
    rueckruf    date
  );
  create index if not exists anfragen_marke on anfragen (marke, eingegangen desc);
  create table if not exists verlauf (
    id      bigint generated always as identity primary key,
    anfrage uuid not null references anfragen (id) on delete cascade,
    zeit    timestamptz not null default now(),
    art     text not null,
    text    text not null
  );
  create index if not exists verlauf_anfrage on verlauf (anfrage, zeit);
  create table if not exists fehlversuche (
    wer  text not null,
    zeit timestamptz not null default now()
  );
  create index if not exists fehlversuche_wer on fehlversuche (wer, zeit);
`;

async function postgres(adresse: string): Promise<Datenbank> {
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: adresse, max: 3, connectionTimeoutMillis: 8_000, idleTimeoutMillis: 10_000 });
  pool.on("error", (e) => console.error("[db] Verbindung verloren:", e.message));
  // Zwei gleichzeitige Starts dürfen sich beim Anlegen nicht in die Quere kommen
  await pool.query(`select pg_advisory_xact_lock(20261216); ${TABELLEN}`);
  return { frage: async <T>(sql: string, werte: unknown[] = []) => (await pool.query(sql, werte)).rows as T[] };
}

async function aufDiesemRechner(): Promise<Datenbank> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { mkdirSync } = await import("node:fs");
  mkdirSync(".data", { recursive: true });
  const db = await PGlite.create(".data/crm");
  await db.exec(TABELLEN);
  const datenbank: Datenbank = { frage: async <T>(sql: string, werte: unknown[] = []) => (await db.query<T>(sql, werte)).rows };
  const [{ zahl }] = await datenbank.frage<{ zahl: number }>("select count(*)::int as zahl from anfragen");
  if (zahl === 0) await (await import("@/crm/beispiele")).legeBeispieleAn(datenbank);
  return datenbank;
}

const global = globalThis as typeof globalThis & { crmDatenbank?: Promise<Datenbank> };

export const nurLokal = () => !process.env.DATABASE_URL && process.env.NODE_ENV !== "production";

export function db(): Promise<Datenbank> {
  if (!global.crmDatenbank) {
    const adresse = process.env.DATABASE_URL;
    if (!adresse && !nurLokal()) return Promise.reject(new Error("DATABASE_URL fehlt"));
    global.crmDatenbank = (adresse ? postgres(adresse) : aufDiesemRechner()).catch((e) => {
      global.crmDatenbank = undefined; // beim nächsten Aufruf neu versuchen
      throw e;
    });
  }
  return global.crmDatenbank;
}
