import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";

import { SanfteKlappen } from "@/components/SanfteKlappen";

import "./globals.css";

/* Eine zeitgemäße Grotesk für alles: kräftig und eng gesetzt in den
   Aussagen, ruhig im Fließtext. Weder RADEX (Archivo/Fira) noch die
   üblichen Baukasten-Schriften. */
const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* Indexiert wird erst nach Freigabe der Domain und der Preise —
   bis dahin ist die Vorschau für Suchmaschinen gesperrt. */
const indexieren = process.env.SITE_INDEX === "1";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "https://badsanieren.vercel.app"),
  title: "Badsanierung Frankfurt am Main | Komplettbad zum Festpreis",
  description:
    "Planen Sie Ihre Komplettbadsanierung in Frankfurt. Badpakete, abgestimmte Technik und ein verbindliches Angebot nach Prüfung.",
  alternates: { canonical: "/" },
  robots: indexieren ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    title: "Altes Bad raus. Neues Bad rein. – Komplettbadsanierung in Frankfurt",
    description: "Ein Ansprechpartner. Ein verbindlicher Festpreis nach technischer Prüfung.",
    images: ["/bilder/bad/hero-walk-in-dusche-wanne.webp"],
    locale: "de_DE",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#103C91",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html className={schibsted.variable} lang="de">
      <body className="antialiased">
        <a
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:text-royal focus:shadow-lg"
          href="#inhalt"
        >
          Zum Inhalt springen
        </a>
        {children}
        <SanfteKlappen />
      </body>
    </html>
  );
}
