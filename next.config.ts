import type { NextConfig } from "next";

/* BADSANIEREN — eigenständige Landingpage, getrennt von RADEX und
   BADEXPERTE. Keine Weiterleitungen, keine gemeinsamen Routen. */
const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
