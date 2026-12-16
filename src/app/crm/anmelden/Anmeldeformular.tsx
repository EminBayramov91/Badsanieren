"use client";

import { useActionState } from "react";

import { anmelden } from "@/app/crm/aktionen";
import { Knopf } from "@/crm/Knopf";

export function Anmeldeformular() {
  const [fehler, aktion] = useActionState(anmelden, null);
  return (
    <form action={aktion} className="mt-6">
      <label className="font-semibold" htmlFor="passwort">
        Passwort
      </label>
      <input
        aria-describedby={fehler ? "fehler" : undefined}
        aria-invalid={fehler ? true : undefined}
        autoComplete="current-password"
        className="crm-eingabe mt-1.5"
        id="passwort"
        name="passwort"
        required
        type="password"
      />
      <p className="mt-2 min-h-6 font-semibold text-faellig" id="fehler" role="alert">
        {fehler}
      </p>
      <Knopf className="crm-knopf crm-knopf-voll mt-2 w-full">Anmelden</Knopf>
    </form>
  );
}
