import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Kitchen Crisp — The everyday pantry", description: "Premixes for your kitchen. Shop authentic home-style premixes from Kitchen Crisp, with cash on delivery." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
