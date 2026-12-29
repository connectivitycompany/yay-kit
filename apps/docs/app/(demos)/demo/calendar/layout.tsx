import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Lemon Days", template: "%s · Lemon Days" } };

const CalendarLayout = ({ children }: { children: ReactNode }) => children;

export default CalendarLayout;
