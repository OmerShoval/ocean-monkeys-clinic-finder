import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Figtree, Heebo } from "next/font/google";
import "./globals.css";

// Same pair as the Surf Life Book app: Figtree for Latin, and Heebo, its
// Hebrew sibling, taking over wherever Hebrew appears (Figtree has no Hebrew).
const figtree = Figtree({
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const heebo = Heebo({
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-heebo",
  subsets: ["hebrew", "latin"],
  display: "swap",
});

// Only for the "OCEAN ATHLETE" wordmark beside the logo.
const bebas = Bebas_Neue({ weight: "400", variable: "--font-bebas", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "עומר שובל, מאמן גלישה | ליווי מרחוק וסדנאות",
  description: "עומר שובל, מאמן גלישה. ליווי גלישה מרחוק עם ניתוח אישי כל שבוע, וסדנאות גלישה מסביב לעולם.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#f9f8f4",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="he" dir="rtl" className={`${figtree.variable} ${heebo.variable} ${bebas.variable} h-full`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
