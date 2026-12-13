import type { Metadata, Viewport } from "next";
import { Geist_Pixel } from "next/font/google";
import { StructuredData } from "@/components/StructuredData";
import { settings, siteUrl } from "./content";
import { graph, organization, website } from "./schema";
import { shareImage } from "./seo";
import "./globals.css";

const pixel = Geist_Pixel({
  weight: "400",
  variable: "--font-pixel",
  subsets: ["latin", "latin-ext"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: settings.title,
    template: `%s | ${settings.title}`,
  },
  description: settings.description,
  applicationName: settings.title,
  authors: [{ name: settings.title, url: siteUrl }],
  creator: settings.title,
  publisher: settings.title,
  category: "Design",
  formatDetection: { email: false, telephone: false, address: false },
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
  openGraph: { type: "website", locale: "en_GB", siteName: settings.title, images: [shareImage] },
  twitter: { card: "summary_large_image", images: [shareImage.url] },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={pixel.variable}>
      <body>
        <noscript>
          <style>{".boot{display:none}html,body{height:auto;overflow:auto}"}</style>
        </noscript>
        {children}
        <StructuredData data={graph(organization, website)} />
      </body>
    </html>
  );
}
