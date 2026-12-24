import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SITE_URL } from "@/lib/site-url";
import { DEFAULT_SHARE_IMAGE } from "@/lib/site";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Sunrise Property", template: "%s | Sunrise Property" },
  description:
    "Luxury coastal real estate in Dubai, Los Angeles and Miami. Browse villas, penthouses and waterfront homes with Sunrise Property.",
  icons: { icon: "/icons/icon.webp" },
  // Titles and descriptions come from each page
  openGraph: { type: "website", siteName: "Sunrise Property", images: DEFAULT_SHARE_IMAGE },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#2c3e50" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${playfair.variable}`}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
