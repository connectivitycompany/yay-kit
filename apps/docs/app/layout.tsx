import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree, IBM_Plex_Sans, Outfit } from "next/font/google";
import { Toaster } from "@yaykit/ui";
import "./globals.css";
import { KEYWORDS, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  // only the sticker style uses it, so it loads when needed instead of on every page
  preload: false,
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
  // only the sticker style uses it, so it loads when needed instead of on every page
  preload: false,
});

/* fonts for the calm style (the site default) */
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE.toLowerCase()}`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: KEYWORDS,
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: "/",
    title: `${SITE_NAME} — ${SITE_TAGLINE.toLowerCase()}`,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE.toLowerCase()}`,
    description: SITE_DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fff6e9" },
    { media: "(prefers-color-scheme: dark)", color: "#15121d" },
  ],
};

/* Runs before paint so the saved/system theme never flashes. The site's default is the Sage palette with calm shapes; "sticker" means the original Sticker Pop colours. */
const themeScript = `(function(){try{var t=localStorage.getItem("yay-theme");if(!t){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t;if(localStorage.getItem("yay-style")==="sticker")delete document.documentElement.dataset.style;var p=localStorage.getItem("yay-palette");if(p==="sticker")delete document.documentElement.dataset.palette;else if(p==="custom"){var c=localStorage.getItem("yay-custom-css");if(c){var st=document.createElement("style");st.id="yay-custom-palette";st.textContent=c;document.head.appendChild(st);document.documentElement.dataset.palette="custom"}}else if(p)document.documentElement.dataset.palette=p}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-palette="sage"
      data-style="calm"
      className={`${bricolage.variable} ${figtree.variable} ${outfit.variable} ${plex.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* A plain inline script, so it runs before the first paint. (next/script's beforeInteractive is queued
            until Next's own JavaScript loads, so the page painted light first and then jumped to dark.) */}
        <script id="yay-theme" dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
