import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION } from "@/lib/site";
import { BRAND, BRAND_SHORT } from "@/lib/theme";

/**
 * The web app manifest: the name, colours and icons a phone uses when the
 * site is saved to a home screen, and that browsers and search engines read
 * for the site's icon. The PNGs are drawn from `icon.svg` (the same mark).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND,
    short_name: BRAND_SHORT,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "browser",
    background_color: "#f8fafc",
    theme_color: "#f8fafc",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
