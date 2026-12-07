import { redirect } from "next/navigation";

/** The template's front door: show the first site. */
export default function LocalIndex() {
  redirect("/demo/local/barber");
}
