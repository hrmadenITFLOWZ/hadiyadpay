import type { Metadata } from "next";

import { Inter } from "next/font/google";

import { getSiteUrl } from "../lib/seo";

import { editorFontVariables } from "./editor-fonts";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
});

const metadataBase = getSiteUrl();

export const metadata: Metadata = {
  title: {
    default: "My Hadiyad | Digitale kaarten voor bijzondere momenten",

    template: "%s | My Hadiyad",
  },

  description:
    "Maak en deel een persoonlijke digitale kaart voor een bijzonder moment.",

  metadataBase,

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "My Hadiyad | Digitale kaarten voor bijzondere momenten",

    description:
      "Maak en deel een persoonlijke digitale kaart voor een bijzonder moment.",

    url: "/",

    siteName: "My Hadiyad",

    images: [
      {
        url: "/images/my-hadiyad-logo.png",

        width: 455,

        height: 452,

        type: "image/jpeg",

        alt: "My Hadiyad",
      },
    ],

    locale: "nl_NL",

    type: "website",
  },

  robots: {
    index: true,
    follow: true,
  },

  icons: {
    icon: [
      {
        url: "/images/my-hadiyad-logo.png",

        type: "image/jpeg",

        sizes: "455x452",
      },
    ],

    shortcut: "/images/my-hadiyad-logo.png",

    apple: "/images/my-hadiyad-logo.png",
  },

  twitter: {
    card: "summary",

    title: "My Hadiyad | Digitale kaarten voor bijzondere momenten",

    description:
      "Maak en deel een persoonlijke digitale kaart voor een bijzonder moment.",

    images: ["/images/my-hadiyad-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl">
      <body
        className={`${inter.className} ${editorFontVariables} min-h-screen bg-background text-foreground antialiased selection:bg-amber-200 selection:text-[#203b32]`}
      >
        {children}
      </body>
    </html>
  );
}
