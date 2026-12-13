import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";

/* Schrift wie die Beschriftung eines Handwerker-Transporters: schmal und
   kräftig für Aussagen und Preise, dazu die normale Breite für Fließtext.
   Schmale Schnitte halten auch lange Wörter wie „Komplettbadsanierung“
   auf dem Telefon in einer Zeile. */
const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const barlowSchmal = Barlow_Condensed({
  variable: "--font-barlow-schmal",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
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
    <html className={`${barlow.variable} ${barlowSchmal.variable}`} lang="de">
      <body className="antialiased">
        <a
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-sm focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:text-royal focus:shadow-lg"
          href="#inhalt"
        >
          Zum Inhalt springen
        </a>
        {children}
      </body>
    </html>
  );
}
