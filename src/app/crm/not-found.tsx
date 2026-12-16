import Link from "next/link";

export default function NichtGefunden() {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="crm-karte max-w-[420px] text-center sm:p-8">
        <h1 className="text-2xl font-bold">Diese Anfrage gibt es nicht</h1>
        <p className="mt-1 text-leise">Vielleicht wurde sie gelöscht.</p>
        <Link className="crm-knopf crm-knopf-voll mt-5" href="/crm">
          Zur Liste
        </Link>
      </div>
    </main>
  );
}
