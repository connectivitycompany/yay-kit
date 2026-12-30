import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree, IBM_Plex_Sans, Outfit } from "next/font/google";
import { Toaster } from "@yaykit/ui";
import "./globals.css";
import { styleFonts } from "@/lib/style-fonts";
import { designStyles } from "@/lib/design-styles";
import { HOME_TITLE, KEYWORDS, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  preload: false,
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
  preload: false,
});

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
    default: HOME_TITLE,
    template: `${SITE_NAME} | %s`,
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
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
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

const themeScript = `(function(){try{var t=localStorage.getItem("yay-theme");if(!t){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t;var s=localStorage.getItem("yay-style");if(s==="sticker")delete document.documentElement.dataset.style;else if(s==="block"||s==="pebble")document.documentElement.dataset.style=s;var n=localStorage.getItem("yay-season");if(n)document.documentElement.dataset.season=n;var p=localStorage.getItem("yay-palette");if(["sticker","riso","pastel","night-market"].indexOf(p)>-1)localStorage.removeItem("yay-palette");else if(p==="custom"){var c=localStorage.getItem("yay-custom-css");if(c){var st=document.createElement("style");st.id="yay-custom-palette";st.textContent=c;document.head.appendChild(st);document.documentElement.dataset.palette="custom"}}else if(p)document.documentElement.dataset.palette=p;var l=localStorage.getItem("yay-look");if(${JSON.stringify(designStyles.map((s) => s.id))}.indexOf(l)>-1){var d=document.documentElement.dataset;d.look=l;if(d.palette!=="custom")delete d.palette;delete d.style;delete d.season}}catch(e){}})();`;

/** The browser fetches the manifest as soon as it's linked, and the page doesn't need it to show. */
const manifestScript = `addEventListener("load",function(){setTimeout(function(){var l=document.createElement("link");l.rel="manifest";l.href="/manifest.webmanifest";document.head.appendChild(l)},0)})`;

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html
    lang="en"
    data-theme="light"
    data-palette="sage"
    data-style="calm"
    className={`${bricolage.variable} ${figtree.variable} ${outfit.variable} ${plex.variable} ${styleFonts}`}
    suppressHydrationWarning
  >
    <head>
      {/* inline, not next/script: it must run before first paint to avoid a theme flash */}
      <script id="yay-theme" dangerouslySetInnerHTML={{ __html: themeScript }} />
      <script id="yay-manifest" dangerouslySetInnerHTML={{ __html: manifestScript }} />
    </head>
    <body>
      {children}
      <Toaster />
    </body>
  </html>
);

export default RootLayout;
