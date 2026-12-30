import { BRAND, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";

/** What phones and computers use when someone installs the site. The page links to it after it has loaded: see `app/layout.tsx`. */
export const GET = () =>
  Response.json(
    {
      name: SITE_NAME,
      short_name: SITE_NAME,
      description: SITE_DESCRIPTION,
      start_url: "/",
      display: "standalone",
      background_color: BRAND.cream,
      theme_color: BRAND.cream,
      icons: [
        { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
        { src: "/icons/192.png", type: "image/png", sizes: "192x192" },
        { src: "/icons/512.png", type: "image/png", sizes: "512x512" },
      ],
    },
    { headers: { "content-type": "application/manifest+json" } },
  );
