"use client";

export default function Fehler() {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="crm-karte max-w-[420px] text-center sm:p-8">
        <h1 className="text-2xl font-bold">Die Anfragen sind gerade nicht erreichbar</h1>
        <p className="mt-1 text-leise">Bitte laden Sie die Seite in einer Minute neu. Neue Anfragen kommen weiterhin per E-Mail an.</p>
        <button className="crm-knopf crm-knopf-voll mt-5" onClick={() => location.reload()} type="button">
          Seite neu laden
        </button>
      </div>
    </main>
  );
}
