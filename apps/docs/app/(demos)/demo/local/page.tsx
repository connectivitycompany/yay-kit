import { redirect } from "next/navigation";

/** The template's front door: show the first site. */
const LocalIndex = () => {
  redirect("/demo/local/barber");
};

export default LocalIndex;
