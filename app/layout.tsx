import type { Metadata, Viewport } from "next";
import { Host_Grotesk } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SmoothScroll } from "@/components/SmoothScroll";
import { StructuredData } from "@/components/StructuredData";
import { projects, settings, siteUrl } from "./content";
import { graph, organization, website } from "./schema";
import { shareImage } from "./seo";
import "./globals.css";

const host = Host_Grotesk({
  variable: "--font-host",
  subsets: ["latin", "latin-ext"],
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
    <html lang="en-GB" className={host.variable}>
      <body>
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        <Header email={settings.email} instagram={settings.instagram} strapline={settings.strapline} projects={projects} />
        <main id="content">{children}</main>
        <Footer
          title={settings.title}
          email={settings.email}
          instagram={settings.instagram}
          strapline={settings.strapline}
          contactPrompt={settings.contactPrompt}
          year={new Date().getFullYear()}
        />
        <SmoothScroll />
        <StructuredData data={graph(organization, website)} />
      </body>
    </html>
  );
}
