import "server-only";

import { createHash } from "node:crypto";

import { MARKE } from "@/lib/marke";

/* ---------------------------------------------------------------------------
   Versand einer Anfrage

   SMTP (wie auf dem RADEX-Server), sonst Resend. Fehlt beides, wird in der
   Entwicklung nur protokolliert; in Produktion gilt die Anfrage als nicht
   zugestellt — der Besucher bekommt keine Bestätigung, die nicht stimmt.

   Testanfragen gehen laut INTEGRATION.md nur an
   info@radex-objektmanagement.de mit dem Vermerk TESTANFRAGE. Das
   Produktivziel legt RADEX fest (ANFRAGE_AN), dann ANFRAGE_LIVE=1.
--------------------------------------------------------------------------- */

export interface Post {
  betreff: string;
  text: string;
  html: string;
  antwortAn?: string;
  /** Fotos des Kunden: gehen nur mit dieser einen E-Mail hinaus und werden
      nirgends gespeichert */
  anhaenge?: { name: string; typ: string; inhalt: Buffer }[];
}

export type Ergebnis = { zugestellt: true } | { zugestellt: false; grund: string };

export function ziel(): string {
  return process.env.ANFRAGE_LIVE === "1" && process.env.ANFRAGE_AN ? process.env.ANFRAGE_AN : MARKE.testziel;
}

async function perSmtp(post: Post): Promise<Ergebnis> {
  try {
    const nodemailer = await import("nodemailer");
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: Number(process.env.SMTP_PORT ?? 587) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORT } : undefined,
    });
    await transport.sendMail({
      from: process.env.ANFRAGE_VON ?? process.env.SMTP_USER,
      to: ziel(),
      subject: post.betreff,
      text: post.text,
      html: post.html,
      replyTo: post.antwortAn,
      attachments: post.anhaenge?.map((a) => ({ filename: a.name, contentType: a.typ, content: a.inhalt })),
    });
    return { zugestellt: true };
  } catch (e) {
    return { zugestellt: false, grund: `SMTP: ${e instanceof Error ? e.message : "unbekannt"}` };
  }
}

export async function versende(post: Post): Promise<Ergebnis> {
  if (process.env.SMTP_HOST) return perSmtp(post);

  const schluessel = process.env.RESEND_API_KEY;
  const von = process.env.ANFRAGE_VON;
  if (!schluessel || !von) {
    const grund = `Versand nicht eingerichtet (${[!schluessel && "RESEND_API_KEY", !von && "ANFRAGE_VON"].filter(Boolean).join(", ")})`;
    if (process.env.NODE_ENV === "production") return { zugestellt: false, grund };
    console.info(`\n──── Anfrage (nicht verschickt: ${grund}) ────\nAn: ${ziel()}\nBetreff: ${post.betreff}\nAnhänge: ${post.anhaenge?.map((a) => `${a.name} (${a.inhalt.length} Bytes)`).join(", ") || "keine"}\n\n${post.text}\n`);
    return { zugestellt: true };
  }

  try {
    const antwort = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${schluessel}`,
        "Content-Type": "application/json",
        /* Resend verschickt denselben Schlüssel 24 Stunden lang nur einmal,
           auch wenn der zweite Versuch auf einem anderen Server landet. Im
           Text steht die Projektnummer; wer etwas ändert, schickt neu. */
        "Idempotency-Key": createHash("sha256").update(post.text).digest("hex"),
      },
      body: JSON.stringify({
        from: von,
        to: [ziel()],
        subject: post.betreff,
        text: post.text,
        html: post.html,
        ...(post.antwortAn ? { reply_to: post.antwortAn } : {}),
        ...(post.anhaenge?.length ? { attachments: post.anhaenge.map((a) => ({ filename: a.name, content: a.inhalt.toString("base64") })) } : {}),
      }),
    });
    if (!antwort.ok) return { zugestellt: false, grund: `Resend ${antwort.status}: ${(await antwort.text()).slice(0, 200)}` };
    return { zugestellt: true };
  } catch (e) {
    return { zugestellt: false, grund: `Resend: ${e instanceof Error ? e.message : "unbekannt"}` };
  }
}
