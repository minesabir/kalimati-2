import type { Metadata, Viewport } from "next";
import "./globals.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://kalimati-arabic-learning.minaalbayati05.chatgpt.site";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#f26b5b",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Kalimati 2 — Arabic made joyful",
  description:
    "A playful, structured Arabic learning journey for children and beginner learners.",
  applicationName: "Kalimati 2",
  manifest: `${basePath}/manifest.webmanifest`,
  appleWebApp: {
    capable: true,
    title: "Kalimati 2",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    title: "Kalimati 2 — Every Arabic word is a new adventure",
    description:
      "Learn Arabic through stories, sounds, writing, games, and joyful daily practice.",
    images: [
      {
        url: `${basePath}/og.png`,
        width: 1731,
        height: 909,
        alt: "Kalimati 2 — Arabic made joyful",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kalimati 2 — Arabic made joyful",
    description:
      "A playful, structured Arabic learning journey for young learners.",
    images: [`${basePath}/og.png`],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
