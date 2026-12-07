/**
 * Three small-business sites from one template. Pick the one closest to
 * yours, change the words, and delete the other two.
 * Palettes come from @yaykit/tokens/themes.css.
 */
import type { BookingService, WeeklyHours } from "@yaykit/ui";

export interface SitePack {
  slug: "barber" | "clinic" | "law";
  name: string;
  kind: string;
  tagline: string;
  intro: string;
  palette?: "riso" | "pastel" | "night-market" | "mono";
  mark: string;
  services: (BookingService & { emoji: string })[];
  team: { name: string; role: string; initials: string }[];
  reviews: { quote: string; who: string; stars: number }[];
  faqs: { q: string; a: string }[];
  hours: WeeklyHours;
  address: string;
  phone: string;
  bookCta: string;
}

const weekday: WeeklyHours = { 1: [["09:00", "18:00"]], 2: [["09:00", "18:00"]], 3: [["09:00", "18:00"]], 4: [["09:00", "20:00"]], 5: [["09:00", "20:00"]] };

export const sites: SitePack[] = [
  {
    slug: "barber",
    name: "Sharp & Steady",
    kind: "Barbershop",
    tagline: "Good haircuts, no small talk required.",
    intro: "A two-chair barbershop on Teryan Street. Book online, walk in, or just come for the coffee.",
    palette: "night-market",
    mark: "✂",
    services: [
      { id: "cut", name: "Haircut", minutes: 30, price: "$18", description: "Wash, cut and style.", emoji: "💇" },
      { id: "beard", name: "Beard trim", minutes: 20, price: "$10", description: "Shape-up with a hot towel.", emoji: "🧔" },
      { id: "combo", name: "Cut + beard", minutes: 45, price: "$25", description: "The full refresh.", emoji: "✨" },
      { id: "kids", name: "Kids' cut", minutes: 20, price: "$12", description: "Under 12s, with a lollipop.", emoji: "🧒" },
    ],
    team: [
      { name: "Arman", role: "Owner, barber", initials: "AR" },
      { name: "Lilit", role: "Barber", initials: "LI" },
    ],
    reviews: [
      { quote: "Best fade in the city, and they're always on time.", who: "Davit, regular", stars: 5 },
      { quote: "Booked at 11pm for the next morning. So easy.", who: "Sam", stars: 5 },
    ],
    faqs: [
      { q: "Do you take walk-ins?", a: "Yes, when a chair is free. Booking guarantees your time." },
      { q: "How do I pay?", a: "Card or cash in the shop." },
      { q: "Can I cancel?", a: "Reply to your confirmation email any time before your visit." },
    ],
    hours: { ...weekday, 6: [["10:00", "16:00"]] },
    address: "21 Teryan St, Yerevan",
    phone: "+374 10 000 001",
    bookCta: "Book a chair",
  },
  {
    slug: "clinic",
    name: "Clear Skin Studio",
    kind: "Skin clinic",
    tagline: "Calm, honest skin care.",
    intro: "Dermatologist-led treatments with no pressure to buy anything. Start with a free 15-minute chat.",
    palette: "pastel",
    mark: "❋",
    services: [
      { id: "chat", name: "Free skin chat", minutes: 15, price: "Free", description: "Tell us what's bothering you.", emoji: "💬" },
      { id: "consult", name: "Dermatologist visit", minutes: 30, price: "$45", description: "Full check and a plan.", emoji: "🩺" },
      { id: "facial", name: "Calming facial", minutes: 60, price: "$60", description: "For sensitive or red skin.", emoji: "🌿" },
      { id: "peel", name: "Gentle peel", minutes: 45, price: "$70", description: "Brighter, smoother skin.", emoji: "✨" },
    ],
    team: [
      { name: "Dr. Mia Chen", role: "Dermatologist", initials: "MC" },
      { name: "Nare S.", role: "Skin therapist", initials: "NS" },
      { name: "Ani M.", role: "Front desk", initials: "AM" },
    ],
    reviews: [
      { quote: "They explained everything and didn't upsell me once.", who: "Karen P.", stars: 5 },
      { quote: "My skin hasn't been this calm in years.", who: "Lusine H.", stars: 5 },
    ],
    faqs: [
      { q: "Is the first chat really free?", a: "Yes. 15 minutes, no card needed." },
      { q: "Do you accept insurance?", a: "For dermatologist visits with most local providers — bring your card." },
      { q: "Is it accessible?", a: "Step-free entrance, lift to the first floor and an accessible restroom." },
    ],
    hours: weekday,
    address: "4 Pushkin St, 1st floor, Yerevan",
    phone: "+374 10 000 002",
    bookCta: "Book a visit",
  },
  {
    slug: "law",
    name: "Kowal & Hakobyan",
    kind: "Law office",
    tagline: "Clear legal advice, in plain words.",
    intro: "Family, property and small-business law. We tell you what it will cost before we start.",
    palette: "mono",
    mark: "§",
    services: [
      { id: "intro", name: "Free first call", minutes: 20, price: "Free", description: "Is this something we can help with?", emoji: "📞" },
      { id: "advice", name: "Advice session", minutes: 60, price: "$80", description: "Your situation, your options, next steps.", emoji: "⚖️" },
      { id: "docs", name: "Document review", minutes: 45, price: "$60", description: "Contracts, leases, wills.", emoji: "📄" },
    ],
    team: [
      { name: "Ellery Kowal", role: "Partner, property law", initials: "EK" },
      { name: "Lusine Hakobyan", role: "Partner, family law", initials: "LH" },
    ],
    reviews: [
      { quote: "They gave me a fixed price up front. No surprises.", who: "Small business owner", stars: 5 },
      { quote: "Patient, clear and kind during a hard time.", who: "Family law client", stars: 5 },
    ],
    faqs: [
      { q: "How much will it cost?", a: "After the free call we send a written fixed price or an hourly estimate." },
      { q: "Can we meet online?", a: "Yes — every service can be by video." },
      { q: "Is what I tell you confidential?", a: "Yes, from the very first call." },
    ],
    hours: { 1: [["09:30", "17:30"]], 2: [["09:30", "17:30"]], 3: [["09:30", "17:30"]], 4: [["09:30", "17:30"]], 5: [["09:30", "15:00"]] },
    address: "10 Republic Sq, office 5, Yerevan",
    phone: "+374 10 000 003",
    bookCta: "Book a free call",
  },
];

export const findSite = (slug: string) => sites.find((s) => s.slug === slug);
