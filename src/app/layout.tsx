import type { Metadata } from "next";
import { Hanken_Grotesk, Cardo } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-hanken-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const cardo = Cardo({
  variable: "--font-cardo",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Soho Residences Los Cabos",
  description: "The first ever residences by Soho House come to Cabo del Sol",
  keywords: [
    "Soho Residences",
    "Los Cabos",
    "Cabo San Lucas",
    "luxury condos",
    "beachfront property",
    "Mexico real estate",
    "oceanfront living",
    "pre-sale",
    "investment property",
  ],
  authors: [{ name: "Soho Residences Los Cabos" }],
  creator: "Soho Residences Los Cabos",
  metadataBase: new URL("https://sohoresidencesloscabos.com"),
  alternates: {
    canonical: "https://sohoresidencesloscabos.com",
  },
  openGraph: {
    title: "Soho Residences Los Cabos",
    description: "The first ever residences by Soho House come to Cabo del Sol",
    url: "https://sohoresidencesloscabos.com",
    siteName: "Soho Residences Los Cabos",
    images: [
      {
        url: "/images/Scene2.png",
        width: 1200,
        height: 630,
        alt: "Soho Residences Los Cabos - The first ever residences by Soho House come to Cabo del Sol",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Soho Residences Los Cabos",
    description: "The first ever residences by Soho House come to Cabo del Sol",
    images: ["/images/Scene2.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${hankenGrotesk.variable} ${cardo.variable} antialiased`}
      >
        {children}
        <Analytics />
      </body>
      <GoogleAnalytics gaId="G-CVK50DS673" />
    </html>
  );
}
