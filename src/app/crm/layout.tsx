import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";

/* Eine Schrift, die für gute Lesbarkeit gezeichnet ist: Telefonnummern werden
   hier am Handy abgelesen, 1, l und I dürfen nicht gleich aussehen. */
const schrift = Atkinson_Hyperlegible_Next({
  variable: "--font-crm",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: { absolute: "Anfragen", template: "%s | Anfragen" },
  description: null,
  openGraph: null,
  robots: { index: false, follow: false, nocache: true },
  // Safari macht sonst aus jeder Zahlenfolge einen Anruf
  formatDetection: { telephone: false, email: false, address: false },
};

export default function CrmLayout({ children }: LayoutProps<"/crm">) {
  return (
    <div className={`crm ${schrift.variable}`} id="inhalt">
      {children}
    </div>
  );
}
