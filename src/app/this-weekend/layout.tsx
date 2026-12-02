import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";

// The share card for /this-weekend (the page sets its own title and description)
export const metadata: Metadata = { openGraph: ogMeta("/this-weekend") };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
