import type { Metadata, Viewport } from "next";
import { Host_Grotesk } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SmoothScroll } from "@/components/SmoothScroll";
import { projects, settings } from "./content";
import "./globals.css";

const host = Host_Grotesk({
  variable: "--font-host",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://departmentofminordetail.com"),
  title: {
    default: settings.title,
    template: `%s, ${settings.title}`,
  },
  description: settings.description,
  openGraph: {
    title: settings.title,
    description: settings.description,
    siteName: settings.title,
    images: settings.shareImage ? [{ url: settings.shareImage.src, width: settings.shareImage.width, height: settings.shareImage.height }] : [],
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#efeeeb",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={host.variable}>
      <body>
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        <Header email={settings.email} strapline={settings.strapline} projects={projects} />
        <main id="content">{children}</main>
        <Footer
          title={settings.title}
          email={settings.email}
          strapline={settings.strapline}
          contactPrompt={settings.contactPrompt}
          year={new Date().getFullYear()}
        />
        <SmoothScroll />
      </body>
    </html>
  );
}
