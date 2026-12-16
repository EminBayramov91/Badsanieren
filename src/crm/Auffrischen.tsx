"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/* Holt neue Anfragen jede Minute und beim Zurückkehren in den Tab. */
export function Auffrischen() {
  const router = useRouter();
  useEffect(() => {
    const hole = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const uhr = setInterval(hole, 60_000);
    document.addEventListener("visibilitychange", hole);
    return () => {
      clearInterval(uhr);
      document.removeEventListener("visibilitychange", hole);
    };
  }, [router]);
  return null;
}
