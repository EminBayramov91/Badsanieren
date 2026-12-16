import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { MARKE } from "@/crm/marke";
import { angemeldet } from "@/crm/sitzung";

import { Anmeldeformular } from "./Anmeldeformular";

export const metadata: Metadata = { title: "Anmelden" };

export default async function Anmeldeseite() {
  if (await angemeldet()) redirect("/crm");
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="crm-karte w-full max-w-[400px] sm:p-8">
        <p className="flex items-center gap-2 text-sm font-semibold text-leise">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[3px]" style={{ background: MARKE.farbe }} />
          {MARKE.name}
        </p>
        <h1 className="mt-1 text-2xl font-bold">Anfragen</h1>
        <Anmeldeformular />
      </div>
    </main>
  );
}
