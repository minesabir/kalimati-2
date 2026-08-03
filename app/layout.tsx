import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#f26b5b",
};

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "https";
  const metadataBase = host
    ? new URL(`${protocol}://${host}`)
    : new URL("https://kalimati.example");

  return {
    metadataBase,
    title: "Kalimati — Arabic made joyful",
    description:
      "A playful, structured Arabic learning journey for children and beginner learners.",
    applicationName: "Kalimati",
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      title: "Kalimati",
      statusBarStyle: "black-translucent",
    },
    formatDetection: { telephone: false },
    openGraph: {
      type: "website",
      title: "Kalimati — Every Arabic word is a new adventure",
      description:
        "Learn Arabic through stories, sounds, writing, games, and joyful daily practice.",
      images: [
        {
          url: "/og.png",
          width: 1731,
          height: 909,
          alt: "Kalimati — Arabic made joyful",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Kalimati — Arabic made joyful",
      description:
        "A playful, structured Arabic learning journey for young learners.",
      images: ["/og.png"],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
