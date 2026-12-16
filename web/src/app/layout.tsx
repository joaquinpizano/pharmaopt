import type { Metadata, Viewport } from "next";
import "./globals.css";

const title = "PharmaOpt | Pharmaceutical package review and budget planning";
const description = "Explore 221,667 historical packages, compare experimental rankings and plan a hypothetical review budget. Scores are not shortage probabilities.";
const images = [{ url: "/pharmaopt-share.png", width: 1200, height: 630, alt: title }];

export const viewport: Viewport = { themeColor: "#142C48" };

export const metadata: Metadata = {
  metadataBase: new URL("https://pharmaopt.vercel.app"),
  title,
  description,
  openGraph: { type: "website", siteName: "PharmaOpt", title, description, images },
  twitter: { card: "summary_large_image", title, description, images },
  applicationName: "PharmaOpt",
  icons: {
    icon: { url: "/icon.png", type: "image/png", sizes: "64x64" },
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
