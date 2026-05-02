import type { Metadata } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MarkZero — The annual checkup for your angel portfolio",
  description:
    "Find dead positions in your angel portfolio. Classify each loss under §165(g), §1244, or §1202 QSBS. Walk into your CPA with a Schedule D-ready package.",
  metadataBase: new URL("https://markzero.com"),
  openGraph: {
    title: "MarkZero — The annual checkup for your angel portfolio",
    description:
      "Find dead positions. Classify each loss correctly. Hand your CPA a Schedule D-ready package.",
    type: "website",
    siteName: "MarkZero",
  },
};

const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const tree = (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[var(--color-paper)] text-[var(--color-ink)]">
        {children}
      </body>
    </html>
  );

  if (!clerkConfigured) return tree;
  return <ClerkProvider>{tree}</ClerkProvider>;
}
