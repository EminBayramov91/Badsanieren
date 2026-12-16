"use client";

import { useEffect } from "react";

const DAUER = 380;
const VERLAUF = "cubic-bezier(0.22, 0.72, 0.24, 1)";

/* Jedes <details> geht weich auf und zu. Von selbst springt der Browser:
   Beim Schließen ist der Inhalt weg, bevor sich etwas bewegen kann. Deshalb
   bleibt die Klappe offen, bis die Höhe angekommen ist. Ein Klick mitten in
   der Bewegung dreht sie um. Ohne Skript und bei "weniger Bewegung" klappt
   alles wie gewohnt sofort. */
export function SanfteKlappen() {
  useEffect(() => {
    const laufend = new WeakMap<HTMLDetailsElement, Animation>();

    const klick = (e: MouseEvent) => {
      const ziel = e.target as Element;
      const kopf = ziel.closest?.("summary");
      const klappe = kopf?.parentElement;
      if (!kopf || !(klappe instanceof HTMLDetailsElement) || ziel.closest("a, button")) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();

      const von = klappe.offsetHeight;
      const zu = klappe.open && !("schliesst" in klappe.dataset);
      laufend.get(klappe)?.cancel();

      if (zu) klappe.dataset.schliesst = "";
      else {
        delete klappe.dataset.schliesst;
        klappe.open = true;
      }
      const stil = getComputedStyle(klappe);
      const rand = klappe.offsetHeight - klappe.clientHeight + parseFloat(stil.paddingTop) + parseFloat(stil.paddingBottom);
      const bis = zu ? kopf.offsetHeight + rand : klappe.offsetHeight;

      const lauf = klappe.animate(
        { height: [`${von}px`, `${bis}px`], overflow: ["hidden", "hidden"] },
        // Endhöhe halten, bis zugeklappt ist, sonst blitzt der Inhalt auf
        { duration: DAUER, easing: VERLAUF, fill: "forwards" },
      );
      laufend.set(klappe, lauf);
      lauf.onfinish = () => {
        laufend.delete(klappe);
        if (zu) {
          klappe.open = false;
          delete klappe.dataset.schliesst;
        }
        lauf.cancel();
      };
    };

    document.addEventListener("click", klick);
    return () => document.removeEventListener("click", klick);
  }, []);
  return null;
}
