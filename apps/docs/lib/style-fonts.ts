import { Anton, Archivo, Caprasimo, Chakra_Petch, Instrument_Sans, Newsreader, Nunito, Unbounded } from "next/font/google";

/* Only the ready-made styles use these, so none is preloaded: a font is fetched when a style on the page asks for it. */
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap", preload: false });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap", preload: false });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap", preload: false });
const caprasimo = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--font-caprasimo", display: "swap", preload: false });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap", preload: false });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded", display: "swap", preload: false });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap", preload: false });
const chakra = Chakra_Petch({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-chakra", display: "swap", preload: false });

export const styleFonts = [archivo, newsreader, instrument, caprasimo, anton, unbounded, nunito, chakra].map(({ variable }) => variable).join(" ");
