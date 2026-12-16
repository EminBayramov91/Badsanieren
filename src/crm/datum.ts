const BERLIN = "Europe/Berlin";

/** Der Kalendertag in Deutschland als "2026-12-16", auch wenn der Server anders geht. */
export const tagInBerlin = (d: Date = new Date()) => d.toLocaleDateString("sv-SE", { timeZone: BERLIN });

/** "2026-12-16" um einige Tage verschoben. */
export function tagPlus(tag: string, tage: number) {
  const d = new Date(`${tag}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + tage);
  return d.toISOString().slice(0, 10);
}

export function gibtEs(tag: string) {
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(tag)) return false;
  const d = new Date(`${tag}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(tag);
}

const uhrzeit = (d: Date) => d.toLocaleTimeString("de-DE", { timeZone: BERLIN, hour: "2-digit", minute: "2-digit" });

/** Für die Liste: "14:05", "Gestern", "3. Dez." */
export function kurz(d: Date) {
  const tag = tagInBerlin(d);
  const heute = tagInBerlin();
  if (tag === heute) return uhrzeit(d);
  if (tag === tagPlus(heute, -1)) return "Gestern";
  const jahr = tag.slice(0, 4) === heute.slice(0, 4) ? {} : { year: "numeric" as const };
  return d.toLocaleDateString("de-DE", { timeZone: BERLIN, day: "numeric", month: "short", ...jahr });
}

/** "16. Dezember 2026, 14:05 Uhr" */
export const lang = (d: Date) =>
  `${d.toLocaleDateString("de-DE", { timeZone: BERLIN, day: "numeric", month: "long", year: "numeric" })}, ${uhrzeit(d)} Uhr`;

/** Ein Rückruftag: "heute", "morgen", "seit 2 Tagen fällig", "Mo., 21. Dez." */
export function rueckrufText(tag: string) {
  const heute = tagInBerlin();
  if (tag === heute) return "heute";
  if (tag === tagPlus(heute, 1)) return "morgen";
  if (tag < heute) {
    const tage = Math.round((Date.parse(heute) - Date.parse(tag)) / 86_400_000);
    return tage === 1 ? "seit gestern fällig" : `seit ${tage} Tagen fällig`;
  }
  return new Date(`${tag}T12:00:00Z`).toLocaleDateString("de-DE", { timeZone: BERLIN, weekday: "short", day: "numeric", month: "short" });
}
