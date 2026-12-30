import type { ReactNode } from "react";
import type { NavPicture as Name } from "@/lib/nav";

const pictures: Record<Name, ReactNode> = {
  sections: <><rect x="3" y="4" width="18" height="6" rx="2" /><path d="M3 14h18M3 19h11" /></>,
  screens: <><rect x="6.5" y="2.5" width="11" height="19" rx="3" /><path d="M10.5 18h3" /></>,
  templates: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18M9 9v11" /></>,
  emails: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m3.5 7.5 8.5 6 8.5-6" /></>,
  ai: <><path d="M4 11a7 7 0 0 1 7-7h2a7 7 0 0 1 0 14h-1l-5 3v-4.2A7 7 0 0 1 4 11z" /><path d="M9 9.5v3M12 8v6M15 9.5v3" /></>,
  charts: <><path d="M4 20V4M4 20h16M8.5 16v-4M13 16V8M17.5 16v-6" /></>,
  backgrounds: <><path d="M2.5 9c3-3.5 6-3.5 9.5 0s6.5 3.5 9.5 0M2.5 16c3-3.5 6-3.5 9.5 0s6.5 3.5 9.5 0" /></>,
  shaders: <><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" /></>,
  helpers: <><path d="M9 5C6.5 5 7.500 11 4.500 12c3 1 2 7 4.500 7M15 5c2.500 0 1.500 6 4.500 7-3 1-2 7-4.500 7M12 9.500v5M9.500 12h5" /></>,
  icons: <><path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7M10 20.5h4" /></>,
  themes: <><rect x="4" y="3" width="16" height="7" rx="2" /><path d="M12 10v4M10 14h4v7h-4z" /></>,
  colors: <><circle cx="9" cy="9" r="5.5" /><circle cx="15" cy="15" r="5.5" /></>,
  start: <path d="M5 12h14M13 6l6 6-6 6" />,
  cli: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M7 9.5l3 2.5-3 2.5M13 15h4" /></>,
  mcp: <><path d="M8 3v5M16 3v5M5 8h14v3a7 7 0 0 1-14 0zM12 18v3.5" /></>,
  skills: <><path d="M12 6.5C10 5 7 4.5 3 5v13.5c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5zM12 6.5V20" /></>,
  accessibility: <><circle cx="12" cy="4.5" r="1.8" /><path d="M4.5 9.5l7.5 1.5 7.5-1.5M12 11v4M8.5 21l3.5-6 3.5 6" /></>,
  guides: <><path d="M12 21V3M12 5h6.500L21 7.500 18.500 10H12M12 11.500H5.500L3 14l2.500 2.500H12" /></>,
  figma: <><rect x="3.500" y="3.500" width="17" height="17" rx="4" /><circle cx="12" cy="12" r="3.500" /><path d="M12 3.500v5M12 15.500v5" /></>,
  support: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3.500" /><path d="M9.500 9.500 5.700 5.700M14.500 9.500l3.800-3.800M9.500 14.500l-3.800 3.800M14.500 14.500l3.800 3.800" /></>,
  changelog: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>,
};

export const NavPicture = ({ name }: { name: Name }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {pictures[name]}
  </svg>
);
