import type { NextConfig } from "next";

/* BADSANIEREN — eigenständige Landingpage, getrennt von RADEX und
   BADEXPERTE. Keine Weiterleitungen, keine gemeinsamen Routen. */
const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  /* CRM: pglite ist die Datenbank für diesen Rechner, der Server braucht sie nicht */
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  outputFileTracingExcludes: { "/*": ["node_modules/@electric-sql/**", ".data/**"] },
  async headers() {
    return [
      {
        source: "/crm/:pfad*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
