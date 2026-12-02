import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";

// The share card for /contributors; each profile sets its own
export const metadata: Metadata = { openGraph: ogMeta("/contributors") };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
