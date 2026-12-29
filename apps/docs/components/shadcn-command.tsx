import { SITE_URL } from "@/lib/site";
import { InstallCommand } from "./install-command";

/** The shadcn command that copies one primitive into a project. */
export const ShadcnCommand = ({ slug }: { slug: string }) => (
  <InstallCommand kind="run" pkg={`shadcn@latest add ${SITE_URL}/r/${slug}.json`} className="w-full max-w-[44rem]" />
);
