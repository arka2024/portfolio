import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arkabrata Roy — Shubho Kolkata | Interactive 3D Portfolio",
  description:
    "An immersive Durga Puja journey through Kolkata — where technology meets culture. Portfolio of Arkabrata Roy, Software Engineer, Backend Developer & AI/ML Engineer.",
  keywords: [
    "Arkabrata Roy",
    "Kolkata 3D Portfolio",
    "Durga Puja Three.js",
    "Software Engineer",
    "Backend Systems",
    "Generative AI",
    "RAG",
    "Kafka",
    "Next.js",
  ],
  authors: [{ name: "Arkabrata Roy", url: "https://github.com/arka2024" }],
  creator: "Arkabrata Roy",
  manifest: "/manifest.json",
  openGraph: {
    title: "Shubho Kolkata — Arkabrata Roy | Software & AI/ML Engineer",
    description:
      "A cinematic 3D Ambassador taxi journey through Kolkata during Durga Puja.",
    type: "website",
    locale: "en_US",
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#101820",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#101820] text-[#F4EBDD] antialiased selection:bg-[#C6A36A]/30 selection:text-[#F4EBDD]">
        {children}
      </body>
    </html>
  );
}
