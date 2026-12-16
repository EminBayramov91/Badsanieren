import { abmelden } from "@/app/crm/aktionen";
import { rueckrufText, tagInBerlin } from "@/crm/datum";
import { MARKE } from "@/crm/marke";
import { statusName, type StatusId } from "@/crm/status";

export const RAHMEN = "mx-auto w-full max-w-[1180px] px-4 sm:px-6";

export function Kopf() {
  return (
    <header className="bg-tinte text-white">
      <div className={`${RAHMEN} flex min-h-14 items-center justify-between gap-4`}>
        <p className="flex min-w-0 items-center gap-2.5">
          <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-[3px] ring-1 ring-white/50" style={{ background: MARKE.farbe }} />
          <span className="truncate font-bold">{MARKE.name}</span>
          <span className="text-white/75">Anfragen</span>
        </p>
        <form action={abmelden}>
          <button className="min-h-11 px-1 font-semibold underline-offset-4 hover:underline" type="submit">
            Abmelden
          </button>
        </form>
      </div>
    </header>
  );
}

const TON: Record<StatusId, string> = {
  neu: "bg-blau text-white",
  kontakt: "bg-blau-hell text-blau",
  angebot: "bg-blau-hell text-blau",
  auftrag: "bg-auftrag-hell text-auftrag",
  absage: "border border-linie bg-papier text-leise",
};

const SCHILD = "inline-flex items-center rounded-md px-2 py-0.5 text-sm font-semibold whitespace-nowrap";

export const Status = ({ id }: { id: StatusId }) => <span className={`${SCHILD} ${TON[id]}`}>{statusName(id)}</span>;

export const Testschild = () => <span className={`${SCHILD} border border-dashed border-leise text-leise`}>Test</span>;

export function Rueckruf({ tag }: { tag: string }) {
  const dran = tag <= tagInBerlin();
  return <span className={`${SCHILD} ${dran ? "bg-faellig-hell text-faellig" : "border border-linie bg-papier text-leise"}`}>Rückruf {rueckrufText(tag)}</span>;
}

export const telefonlink = (nummer: string) => `tel:${nummer.trim().replace(/\(0\)/, "").replace(/(?!^\+)\D/g, "")}`;
