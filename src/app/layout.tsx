import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wayline — Every rep moves us forward",
  description:
    "A guilt-free group fitness companion built around The Living Line. Walks, home yoga, stretches, and gym days all count equally. No login wall, no pressure — just shared progress.",
  applicationName: "Wayline",
  keywords: [
    "group fitness",
    "accountability",
    "beginner fitness",
    "no pressure fitness",
    "wayline",
  ],
  icons: {
    icon: "/icon.svg",
    apple: "/brand/wayline-logo.svg",
  },
  openGraph: {
    title: "Wayline — Every rep moves us forward",
    description:
      "One living line shared with your crew. Bend, don't break. No pressure, just progress.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#050706",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={manrope.variable}>
      <body className="antialiased selection:bg-[#B7FF00] selection:text-[#101800]">
        {children}
      </body>
    </html>
  );
}
